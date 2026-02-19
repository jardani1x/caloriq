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

  // GET /api/log?date=YYYY-MM-DD
  if (req.method === 'GET') {
    const { date } = req.query;
    const start = date ? new Date(date as string) : new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setHours(23, 59, 59, 999);

    const logs = await prisma.foodLog.findMany({
      where: { userId, date: { gte: start, lte: end } },
      include: { food: true },
      orderBy: { date: 'desc' },
    });
    return res.json(logs);
  }

  // POST /api/log
  if (req.method === 'POST') {
    const { foodId, grams, date } = req.body;
    const log = await prisma.foodLog.create({
      data: { userId, foodId, grams, date: date ? new Date(date) : new Date() },
      include: { food: true },
    });
    return res.json(log);
  }

  // DELETE /api/log/:id
  if (req.method === 'DELETE') {
    const id = req.url?.split('/').pop();
    if (!id) return res.status(400).json({ error: 'ID required' });
    await prisma.foodLog.deleteMany({ where: { id, userId } });
    return res.json({ success: true });
  }

  return res.status(404).json({ error: 'Not found' });
}
