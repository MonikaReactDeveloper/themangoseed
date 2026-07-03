import type { VercelRequest, VercelResponse } from '@vercel/node';
import crypto from 'crypto';
import { findUserByEmail, getLicensesForUser, getChapters } from '../lib/db';

const SECRET = process.env.SIGNED_URL_SECRET || 'mangoseed-signed-url-secret-2026';

export function generateSignedUrl(email: string, edition: string, chapterIndex: number): string {
  const expires = Date.now() + 5 * 60 * 1000; // 5 minutes validity
  const payload = `${email}:${edition}:${chapterIndex}:${expires}`;
  const signature = crypto.createHmac('sha256', SECRET).update(payload).digest('hex');
  const token = Buffer.from(`${payload}:${signature}`).toString('base64');
  return `/api/book/page?token=${encodeURIComponent(token)}`;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { token } = req.query;

  if (!token || typeof token !== 'string') {
    return res.status(400).json({ error: 'Invalid or missing access token.' });
  }

  try {
    const decoded = Buffer.from(token, 'base64').toString('utf-8');
    const parts = decoded.split(':');
    if (parts.length !== 5) {
      return res.status(400).json({ error: 'Malformed access token.' });
    }

    const [email, edition, chapterIndexStr, expiresStr, signature] = parts;
    const expires = parseInt(expiresStr, 10);
    const chapterIndex = parseInt(chapterIndexStr, 10);

    // Verify Expiration
    if (Date.now() > expires) {
      return res.status(403).json({ error: 'Access token expired. Please reload page.' });
    }

    // Verify Cryptographic Signature
    const expectedPayload = `${email}:${edition}:${chapterIndex}:${expires}`;
    const expectedSignature = crypto.createHmac('sha256', SECRET).update(expectedPayload).digest('hex');
    if (signature !== expectedSignature) {
      return res.status(403).json({ error: 'Invalid access token signature.' });
    }

    // Validate License
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid reader session.' });
    }

    const licenses = await getLicensesForUser(email);
    const hasLicense = licenses.some(l => l.edition === edition && l.status === 'active');
    if (!hasLicense) {
      return res.status(403).json({ error: 'No active E-Book license found.' });
    }

    const chapters = await getChapters();
    const chapter = chapters.find((ch: any) => ch.number === chapterIndex);
    if (!chapter) {
      return res.status(444).json({ error: 'Requested page does not exist.' });
    }

    // Serve chapter content page-by-page
    return res.status(200).json({
      chapter,
      watermark: {
        email: user.email,
        orderId: licenses.find(l => l.edition === edition)?.paymentId || `MS${Math.floor(10000 + Math.random() * 90000)}`
      }
    });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Failed to authenticate secure resource.' });
  }
}
