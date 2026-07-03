import type { VercelRequest, VercelResponse } from '@vercel/node';
import { findUserByEmail, getLicensesForUser } from '../lib/db';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  try {
    const email = Buffer.from(token, 'base64').toString('utf-8');
    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({ error: 'User session invalid.' });
    }

    // Verify Device Limit
    const fingerprint = req.headers['x-device-fingerprint'] as string || req.query.fingerprint as string;
    if (fingerprint) {
      const devices = user.devices || [];
      if (!devices.includes(fingerprint)) {
        if (devices.length >= 3) {
          return res.status(403).json({ error: 'Device limit reached. Maximum of 3 registered devices permitted.' });
        }
        devices.push(fingerprint);
        user.devices = devices;
        await saveUser(user);
      }
    }

    const licenses = await getLicensesForUser(email);


    return res.status(200).json({
      user: {
        email: user.email,
        name: user.name,
        billing: user.billing
      },
      licenses
    });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}
