import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getSubscribers, getContacts } from '../lib/db';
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

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const subscribers = await getSubscribers();
    const contacts = await getContacts();

    return res.status(200).json({
      subscribers,
      contacts,
    });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to fetch admin dashboard stats' });
  }
}
