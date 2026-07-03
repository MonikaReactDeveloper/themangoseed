import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getCoupons, saveCoupon } from '../lib/db';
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
      const coupons = await getCoupons();
      return res.status(200).json({ coupons });
    }

    if (method === 'POST') {
      const { code, discountPercent, active } = req.body || {};
      if (!code || typeof discountPercent !== 'number') {
        return res.status(400).json({ error: 'Code and discountPercent are required.' });
      }

      const coupon = {
        code: code.toUpperCase().trim(),
        discountPercent,
        active: active !== false,
      };

      const success = await saveCoupon(coupon);
      if (success) {
        return res.status(200).json({ success: true, coupon });
      } else {
        return res.status(500).json({ error: 'Failed to save coupon' });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}
