import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { days = '30' } = req.query;
    const userId = req.userId!;

    const logs = await prisma.weightLog.findMany({
      where: {
        userId,
      },
      orderBy: {
        date: 'desc',
      },
      take: parseInt(days as string),
    });

    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch weight logs' });
  }
});

router.post('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { weight, date } = req.body;
    const userId = req.userId!;

    // Convert lbs to kg if needed
    const weightKg = weight;

    const log = await prisma.weightLog.create({
      data: {
        userId,
        weight: weightKg,
        date: date ? new Date(date) : new Date(),
      },
    });

    res.json(log);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create weight log' });
  }
});

router.delete('/:id', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { id } = req.params;
    const userId = req.userId!;

    await prisma.weightLog.deleteMany({
      where: {
        id,
        userId,
      },
    });

    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete weight log' });
  }
});

export default router;
