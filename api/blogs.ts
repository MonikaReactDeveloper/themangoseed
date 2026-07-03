import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getBlogs, getBlogBySlug } from './lib/db';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { slug } = req.query;

  try {
    if (slug && typeof slug === 'string') {
      const blog = await getBlogBySlug(slug);
      if (!blog) {
        return res.status(404).json({ error: 'Blog not found' });
      }
      return res.status(200).json(blog);
    }

    const blogs = await getBlogs();
    return res.status(200).json(blogs);
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to retrieve blogs.' });
  }
}
