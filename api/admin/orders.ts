import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getOrders, saveOrder } from '../lib/db';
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
      const orders = await getOrders();
      return res.status(200).json({ orders });
    }

    if (method === 'POST') {
      // Mark as refunded
      const { orderId, action } = req.body || {};
      if (!orderId) {
        return res.status(400).json({ error: 'OrderId is required.' });
      }

      const orders = await getOrders();
      const order = orders.find(o => o.orderId === orderId);

      if (!order) {
        return res.status(404).json({ error: 'Order not found.' });
      }

      if (action === 'refund') {
        order.status = 'refunded';
        await saveOrder(order);
        return res.status(200).json({ success: true, order });
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Server error' });
  }
}
