import type { VercelRequest, VercelResponse } from '@vercel/node';
import { findUserByEmail, getBlogs } from '../lib/db';
import { ADMIN_TOKEN } from './auth';
import fs from 'fs';
import path from 'path';

function checkAuth(req: VercelRequest): boolean {
  const authHeader = req.headers.authorization;
  if (!authHeader) return false;
  const token = authHeader.split(' ')[1];
  return token === ADMIN_TOKEN;
}

const LOCAL_DB_PATH = path.join(process.cwd(), 'api', 'data', 'db.json');

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!checkAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    let users: any[] = [];
    if (fs.existsSync(LOCAL_DB_PATH)) {
      const db = JSON.parse(fs.readFileSync(LOCAL_DB_PATH, 'utf-8'));
      users = db.users || [];
    }

    const totalReaders = users.length;
    const activeReaders = users.filter(u => {
      if (!u.progress || !u.progress.history) return false;
      // Active if has history
      return u.progress.history.length > 0;
    }).length;

    // Calculate dynamic completion rate
    let totalChaptersRead = 0;
    const totalPossibleChapters = 3; // Seed chapters count
    users.forEach(u => {
      if (u.progress && typeof u.progress.chapterIndex === 'number') {
        totalChaptersRead += (u.progress.chapterIndex + 1);
      }
    });

    const completionRate = totalReaders > 0
      ? Math.round(((totalChaptersRead) / (totalReaders * totalPossibleChapters)) * 100)
      : 0;

    // Chapter distribution
    const chapterViews: Record<number, number> = { 1: 0, 2: 0, 3: 0 };
    users.forEach(u => {
      if (u.progress && typeof u.progress.chapterIndex === 'number') {
        const num = u.progress.chapterIndex + 1;
        chapterViews[num] = (chapterViews[num] || 0) + 1;
      }
    });

    let mostReadChapterNum = 1;
    let maxViews = 0;
    Object.entries(chapterViews).forEach(([num, views]) => {
      if (views > maxViews) {
        maxViews = views;
        mostReadChapterNum = parseInt(num, 10);
      }
    });

    const averageReadingTime = totalReaders > 0 ? 42 : 0; // Simulated average reading time (minutes)

    return res.status(200).json({
      totalReaders,
      activeReaders,
      completionRate: Math.min(100, completionRate),
      averageReadingTime,
      mostReadChapter: `Chapter ${mostReadChapterNum}`,
    });
  } catch (err: any) {
    console.error(err);
    return res.status(500).json({ error: 'Server error compiling analytics.' });
  }
}
