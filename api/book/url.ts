import type { VercelRequest, VercelResponse } from '@vercel/node';
import { findUserByEmail, getLicensesForUser } from '../lib/db';
import { generateSignedUrl } from './page';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  const { edition, chapterIndex } = req.query;
  if (!edition || !chapterIndex || typeof edition !== 'string' || typeof chapterIndex !== 'string') {
    return res.status(400).json({ error: 'Edition and chapterIndex are required.' });
  }

  try {
    const email = Buffer.from(token, 'base64').toString('utf-8');
    const user = await findUserByEmail(email);

    if (!user) return res.status(401).json({ error: 'Session invalid.' });

    const licenses = await getLicensesForUser(email);
    const hasLicense = licenses.some(l => l.edition === edition && l.status === 'active');
    if (!hasLicense) {
      return res.status(403).json({ error: 'No active license for this format.' });
    }

    const chIdx = parseInt(chapterIndex, 10);
    const signedUrl = generateSignedUrl(email, edition, chIdx);

    return res.status(200).json({ signedUrl });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Server error generating signed resource URL.' });
  }
}
