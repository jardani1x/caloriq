import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { date } = req.query;
    const userId = req.userId!;

    const startOfDay = date 
      ? new Date(date as string)
      : new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(startOfDay);
    endOfDay.setHours(23, 59, 59, 999);

    const logs = await prisma.foodLog.findMany({
      where: {
        userId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      include: {
        food: true,
      },
      orderBy: {
        date: 'desc',
      },
    });

    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch logs' });
  }
});

router.post('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { foodId, grams, date } = req.body;
    const userId = req.userId!;

    const log = await prisma.foodLog.create({
      data: {
        userId,
        foodId,
        grams,
        date: date ? new Date(date) : new Date(),
      },
      include: {
        food: true,
      },
    });

    res.json(log);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create log' });
  }
});

router.delete('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    await prisma.foodLog.deleteMany({
      where: {
        id,
        userId,
      },
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete log' });
  }
});

export default router;
