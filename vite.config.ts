import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { inspectAttr } from 'plugin-inspect-react-code'
import fs from 'fs'
import url from 'url'

// Middleware to run Vercel Serverless Functions locally inside Vite dev server
function localApiPlugin() {
  return {
    name: 'local-api-middleware',
    configureServer(server: any) {
      server.middlewares.use(async (req: any, res: any, next: any) => {
        if (!req.url?.startsWith('/api')) {
          return next();
        }

        try {
          const parsedUrl = url.parse(req.url, true);
          const pathname = parsedUrl.pathname || '';
          
          // Map /api/xxx to api/xxx.ts or api/xxx/index.ts or check subdirectory (e.g. /api/checkout/stripe)
          const apiFilePath = path.join(process.cwd(), pathname + '.ts');
          const apiIndexPath = path.join(process.cwd(), pathname, 'index.ts');
          
          let targetPath = '';
          if (fs.existsSync(apiFilePath)) {
            targetPath = apiFilePath;
          } else if (fs.existsSync(apiIndexPath)) {
            targetPath = apiIndexPath;
          } else {
            res.statusCode = 404;
            return res.end(JSON.stringify({ error: `API endpoint ${pathname} not found` }));
          }

          // Parse body if method is POST/PUT/DELETE
          let body = {};
          if (['POST', 'PUT', 'DELETE'].includes(req.method || '')) {
            const buffers = [];
            for await (const chunk of req) {
              buffers.push(chunk);
            }
            const rawBody = Buffer.concat(buffers).toString();
            try {
              body = rawBody ? JSON.parse(rawBody) : {};
            } catch (e) {
              body = {};
            }
          }

          // Prepare mock VercelRequest & VercelResponse
          const vercelReq = Object.assign(req, {
            query: parsedUrl.query,
            body: body,
          });

          const vercelRes = {
            status(code: number) {
              res.statusCode = code;
              return this;
            },
            json(data: any) {
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify(data));
              return this;
            },
            send(data: any) {
              res.end(data);
              return this;
            }
          };

          // Dynamically load the TypeScript file using Vite's ssrLoadModule
          const module = await server.ssrLoadModule(targetPath);
          const handler = module.default;

          if (typeof handler === 'function') {
            await handler(vercelReq, vercelRes);
          } else {
            res.statusCode = 500;
            res.end(JSON.stringify({ error: `Default export in ${targetPath} is not a function` }));
          }
        } catch (err: any) {
          console.error('Local API Error:', err);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: err.message || 'Internal Server Error' }));
        }
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [inspectAttr(), react(), localApiPlugin()],
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
