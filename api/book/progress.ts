import type { VercelRequest, VercelResponse } from '@vercel/node';
import { findUserByEmail, saveUser } from '../lib/db';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  try {
    const email = Buffer.from(token, 'base64').toString('utf-8');
    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized user.' });
    }

    if (req.method === 'GET') {
      return res.status(200).json({ progress: user.progress || {} });
    }

    if (req.method === 'POST') {
      const { progress } = req.body || {};
      if (!progress) {
        return res.status(400).json({ error: 'Progress details are required.' });
      }

      user.progress = {
        ...(user.progress || {}),
        ...progress
      };

      const success = await saveUser(user);
      if (success) {
        return res.status(200).json({ success: true, progress: user.progress });
      } else {
        return res.status(500).json({ error: 'Failed to update reading progress.' });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}
