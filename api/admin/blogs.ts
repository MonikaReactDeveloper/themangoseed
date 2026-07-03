import type { VercelRequest, VercelResponse } from '@vercel/node';
import { saveBlog, deleteBlog } from '../lib/db';
import { ADMIN_TOKEN } from './auth';

function checkAuth(req: VercelRequest): boolean {
  const authHeader = req.headers.authorization;
  if (!authHeader) return false;
  const token = authHeader.split(' ')[1];
  return token === ADMIN_TOKEN;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!checkAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const method = req.method;

  try {
    if (method === 'POST' || method === 'PUT') {
      const { slug, title, date, author, readTime, excerpt, content } = req.body || {};
      
      if (!slug || !title || !content || !Array.isArray(content)) {
        return res.status(400).json({ error: 'Missing required blog fields' });
      }

      const blog = {
        slug: slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-'),
        title,
        date: date || new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
        author: author || 'Dhruv Jain',
        readTime: readTime || `${Math.max(1, Math.round(content.join(' ').split(' ').length / 200))} min read`,
        excerpt,
        content,
      };

      const success = await saveBlog(blog);
      if (success) {
        return res.status(200).json({ success: true, blog });
      } else {
        return res.status(500).json({ error: 'Failed to save blog' });
      }
    }

    if (method === 'DELETE') {
      const { slug } = req.body || {};
      if (!slug || typeof slug !== 'string') {
        return res.status(400).json({ error: 'Slug is required for deletion' });
      }

      const success = await deleteBlog(slug);
      if (success) {
        return res.status(200).json({ success: true });
      } else {
        return res.status(500).json({ error: 'Failed to delete blog' });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}
