import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getCoupons } from '../lib/db';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { code } = req.body || {};

  if (!code || typeof code !== 'string') {
    return res.status(400).json({ error: 'Coupon code is required.' });
  }

  try {
    const coupons = await getCoupons();
    const coupon = coupons.find(c => c.code.toUpperCase() === code.toUpperCase() && c.active);

    if (coupon) {
      return res.status(200).json({ success: true, discountPercent: coupon.discountPercent });
    }

    return res.status(400).json({ success: false, error: 'Invalid or expired discount code.' });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to validate discount coupon.' });
  }
}
