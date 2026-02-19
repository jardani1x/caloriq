import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

router.get('/search', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { q } = req.query;
    
    if (!q || typeof q !== 'string') {
      return res.status(400).json({ error: 'Query required' });
    }

    const foods = await prisma.food.findMany({
      where: {
        OR: [
          { name: { contains: q, mode: 'insensitive' } },
          { brand: { contains: q, mode: 'insensitive' } },
        ],
      },
      take: 8,
    });

    res.json(foods);
  } catch (error) {
    res.status(500).json({ error: 'Search failed' });
  }
});

router.post('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { name, brand, calories, protein, carbs, fat, fiber } = req.body;

    const food = await prisma.food.create({
      data: {
        name,
        brand,
        calories,
        protein,
        carbs,
        fat,
        fiber,
        source: 'llm',
      },
    });

    res.json(food);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create food' });
  }
});

export default router;
