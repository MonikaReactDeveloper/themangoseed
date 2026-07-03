import type { VercelRequest, VercelResponse } from '@vercel/node';
import { findUserByEmail, saveLicense, saveOrder } from '../lib/db';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

  const token = authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });

  const { edition, paymentId } = req.body || {};

  if (!edition) {
    return res.status(400).json({ error: 'Edition is required.' });
  }

  try {
    const email = Buffer.from(token, 'base64').toString('utf-8');
    const user = await findUserByEmail(email);

    if (!user) {
      return res.status(401).json({ error: 'Unauthorized user.' });
    }

    const payId = paymentId || `simulated-${Date.now()}`;

    const license = {
      email: user.email,
      edition,
      paymentId: payId,
      status: 'active',
      createdAt: new Date().toISOString()
    };

    const order = {
      orderId: payId.startsWith('mock_') ? payId : `MS-${Math.floor(10000 + Math.random() * 90000)}`,
      email: user.email,
      name: user.name,
      amount: edition === 'ebook' ? 349 : 499,
      currency: 'INR',
      edition,
      paymentId: payId,
      status: 'completed',
      createdAt: new Date().toISOString()
    };

    const success = await saveLicense(license);
    if (success) {
      await saveOrder(order);
      return res.status(200).json({ success: true, license });
    } else {
      return res.status(500).json({ error: 'Failed to generate book license' });
    }
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}
