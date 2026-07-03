import type { VercelRequest, VercelResponse } from '@vercel/node';
import { findUserByEmail } from '../lib/db';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, password, fingerprint } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  try {
    const user = await findUserByEmail(email);
    if (!user || user.password !== password) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // Verify Device Limit (Max 3 registered devices)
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

    // Generate a simple token (base64 of email)
    const token = Buffer.from(email).toString('base64');

    return res.status(200).json({
      success: true,
      token,
      user: {
        email: user.email,
        name: user.name,
        billing: user.billing
      }
    });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}
