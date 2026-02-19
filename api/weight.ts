import { VercelRequest, VercelResponse } from '@vercel/node';
import { PrismaClient } from '@prisma/client';
import jwt from 'jsonwebtoken';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-prod';

const authMiddleware = (req: VercelRequest) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith('Bearer ')) return null;
  try {
    return jwt.verify(auth.split(' ')[1], JWT_SECRET) as { userId: string };
  } catch {
    return null;
  }
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const user = authMiddleware(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });
  const userId = user.userId;

  // GET /api/weight?days=30
  if (req.method === 'GET') {
    const days = parseInt(req.query.days as string) || 30;
    const logs = await prisma.weightLog.findMany({
      where: { userId },
      orderBy: { date: 'desc' },
      take: days,
    });
    return res.json(logs);
  }

  // POST /api/weight
  if (req.method === 'POST') {
    const { weight, date } = req.body;
    const log = await prisma.weightLog.create({
      data: { userId, weight, date: date ? new Date(date) : new Date() },
    });
    return res.json(log);
  }

  // DELETE /api/weight/:id
  if (req.method === 'DELETE') {
    const id = req.url?.split('/').pop();
    if (!id) return res.status(400).json({ error: 'ID required' });
    await prisma.weightLog.deleteMany({ where: { id, userId } });
    return res.json({ success: true });
  }

  return res.status(404).json({ error: 'Not found' });
}
