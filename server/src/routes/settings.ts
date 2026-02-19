import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;

    const settings = await prisma.userSettings.findUnique({
      where: { userId },
    });

    res.json(settings || { 
      weightUnit: 'kg', 
      calorieGoal: 2000, 
      proteinGoal: 150, 
      carbGoal: 200, 
      fatGoal: 65 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch settings' });
  }
});

router.put('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { weightUnit, calorieGoal, proteinGoal, carbGoal, fatGoal } = req.body;

    const settings = await prisma.userSettings.upsert({
      where: { userId },
      update: {
        weightUnit,
        calorieGoal,
        proteinGoal,
        carbGoal,
        fatGoal,
      },
      create: {
        userId,
        weightUnit: weightUnit || 'kg',
        calorieGoal: calorieGoal || 2000,
        proteinGoal: proteinGoal || 150,
        carbGoal: carbGoal || 200,
        fatGoal: fatGoal || 65,
      },
    });

    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
});

export default router;
