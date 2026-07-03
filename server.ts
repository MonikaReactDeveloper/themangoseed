/**
 * Express Server — Hostinger Deployment Adapter
 * This wraps all Vercel-style serverless functions into a single Express.js app.
 * Run with: node dist-server/server.js
 */

import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─── Import all API handlers ───────────────────────────────────────────────
import contactHandler from './api/contact.js';
import newsletterHandler from './api/newsletter.js';
import blogsHandler from './api/blogs.js';
import healthHandler from './api/health.js';

import adminAuthHandler from './api/admin/auth.js';
import adminAnalyticsHandler from './api/admin/analytics.js';
import adminBlogsHandler from './api/admin/blogs.js';
import adminBooksHandler from './api/admin/books.js';
import adminContactsHandler from './api/admin/contacts.js';
import adminCouponsHandler from './api/admin/coupons.js';
import adminOrdersHandler from './api/admin/orders.js';

import authLoginHandler from './api/auth/login.js';
import authRegisterHandler from './api/auth/register.js';
import authMeHandler from './api/auth/me.js';

import bookContentHandler from './api/book/content.js';
import bookPageHandler from './api/book/page.js';
import bookProgressHandler from './api/book/progress.js';
import bookUrlHandler from './api/book/url.js';

import checkoutActivateLicenseHandler from './api/checkout/activate-license.js';
import checkoutCouponsHandler from './api/checkout/coupons.js';
import checkoutRazorpayHandler from './api/checkout/razorpay.js';
import checkoutStripeHandler from './api/checkout/stripe.js';

// ─── Express adapter ──────────────────────────────────────────────────────
/**
 * Wraps a Vercel-style handler into an Express route handler.
 */
function adapt(handler: Function) {
  return async (req: Request, res: Response) => {
    // Build a Vercel-compatible request object
    const vercelReq = Object.assign(req, {
      query: req.query as Record<string, string>,
      body: req.body,
      headers: req.headers,
    });

    // Build a Vercel-compatible response object
    const vercelRes = {
      statusCode: 200,
      headers: {} as Record<string, string>,
      status(code: number) {
        this.statusCode = code;
        res.status(code);
        return this;
      },
      setHeader(key: string, value: string) {
        this.headers[key] = value;
        res.setHeader(key, value);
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
      },
      end(data?: any) {
        res.end(data);
        return this;
      },
    };

    try {
      await handler(vercelReq, vercelRes);
    } catch (err: any) {
      console.error('API Error:', err);
      res.status(500).json({ error: err.message || 'Internal Server Error' });
    }
  };
}

// ─── App setup ────────────────────────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// CORS (allow all origins — restrict in production if needed)
app.use((req: Request, res: Response, next: NextFunction) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});

// ─── API Routes ───────────────────────────────────────────────────────────

// General
app.all('/api/health', adapt(healthHandler));
app.all('/api/contact', adapt(contactHandler));
app.all('/api/newsletter', adapt(newsletterHandler));
app.all('/api/blogs', adapt(blogsHandler));

// Admin
app.all('/api/admin/auth', adapt(adminAuthHandler));
app.all('/api/admin/analytics', adapt(adminAnalyticsHandler));
app.all('/api/admin/blogs', adapt(adminBlogsHandler));
app.all('/api/admin/books', adapt(adminBooksHandler));
app.all('/api/admin/contacts', adapt(adminContactsHandler));
app.all('/api/admin/coupons', adapt(adminCouponsHandler));
app.all('/api/admin/orders', adapt(adminOrdersHandler));

// Auth
app.all('/api/auth/login', adapt(authLoginHandler));
app.all('/api/auth/register', adapt(authRegisterHandler));
app.all('/api/auth/me', adapt(authMeHandler));

// Book
app.all('/api/book/content', adapt(bookContentHandler));
app.all('/api/book/page', adapt(bookPageHandler));
app.all('/api/book/progress', adapt(bookProgressHandler));
app.all('/api/book/url', adapt(bookUrlHandler));

// Checkout
app.all('/api/checkout/activate-license', adapt(checkoutActivateLicenseHandler));
app.all('/api/checkout/coupons', adapt(checkoutCouponsHandler));
app.all('/api/checkout/razorpay', adapt(checkoutRazorpayHandler));
app.all('/api/checkout/stripe', adapt(checkoutStripeHandler));

// ─── Static Frontend ──────────────────────────────────────────────────────
// Serve the built React app from dist/
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

// SPA fallback — all non-API routes serve index.html (React Router handles routing)
app.get('*', (req: Request, res: Response) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

// ─── Start Server ─────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🥭 The Mango Seed server running on port ${PORT}`);
  console.log(`   Local: http://localhost:${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV || 'development'}\n`);
});

export default app;
