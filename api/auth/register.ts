import type { VercelRequest, VercelResponse } from '@vercel/node';
import { findUserByEmail, saveUser } from '../lib/db';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { email, password, name, billing, fingerprint } = req.body || {};

  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Email, password, and name are required.' });
  }

  try {
    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    const newUser = {
      email: email.toLowerCase().trim(),
      password, // In a real production app, hash this (e.g. using bcrypt)
      name,
      billing: billing || {},
      devices: fingerprint ? [fingerprint] : [],
      createdAt: new Date().toISOString()
    };

    const success = await saveUser(newUser);
    if (!success) {
      return res.status(500).json({ error: 'Registration failed.' });
    }

    // Generate a simple token (base64 of email)
    const token = Buffer.from(email).toString('base64');
    return res.status(200).json({
      success: true,
      token,
      user: {
        email: newUser.email,
        name: newUser.name,
        billing: newUser.billing
      }
    });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}
