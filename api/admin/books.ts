import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getBooks, saveBookDetails } from '../lib/db';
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
    if (method === 'GET') {
      const books = await getBooks();
      return res.status(200).json({ books });
    }

    if (method === 'POST' || method === 'PUT') {
      const { id, title, price, coverUrl, sampleUrl, published } = req.body || {};
      if (!id || !title || typeof price !== 'number') {
        return res.status(400).json({ error: 'ID, title, and price are required.' });
      }

      const book = {
        id,
        title,
        price,
        coverUrl: coverUrl || '/book-cover-mockup.jpg',
        sampleUrl: sampleUrl || '/sample.pdf',
        published: published !== false,
      };

      const success = await saveBookDetails(book);
      if (success) {
        return res.status(200).json({ success: true, book });
      } else {
        return res.status(500).json({ error: 'Failed to save book configuration' });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}
