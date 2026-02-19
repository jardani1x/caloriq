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

  const { q } = req.query;

  if (req.method === 'GET' && req.url === '/search') {
    if (!q || typeof q !== 'string') return res.status(400).json({ error: 'Query required' });

    const foods = await prisma.food.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { brand: { contains: q, mode: 'insensitive' } },
        ],
      },
      take: 8,
    });
    return res.json(foods);
  }

  if (req.method === 'POST') {
    const { name, brand, calories, protein, carbs, fat, fiber } = req.body;
    const food = await prisma.food.create({
      data: { name, brand, calories, protein, carbs, fat, fiber, source: 'llm' },
    });
    return res.json(food);
  }

  return res.status(404).json({ error: 'Not found' });
}
