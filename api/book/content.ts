import type { VercelRequest, VercelResponse } from '@vercel/node';
import { findUserByEmail, getLicensesForUser, getChapters } from '../lib/db';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Unauthorized. Please login.' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized. Please login.' });

  try {
    const email = Buffer.from(token, 'base64').toString('utf-8');
    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized. Session invalid.' });
    }

    const licenses = await getLicensesForUser(email);
    const hasEbookLicense = licenses.some(
      l => l.edition === 'ebook' && l.status === 'active'
    );

    if (!hasEbookLicense) {
      return res.status(403).json({
        error: 'Forbidden. You do not own a digital license for this E-Book. Please purchase to gain access.'
      });
    }

    const chapters = await getChapters();
    return res.status(200).json({ chapters });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Server error retrieving content.' });
  }
}
