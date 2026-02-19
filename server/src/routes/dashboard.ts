import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { authMiddleware, AuthRequest } from '../middleware/auth.js';

const router = Router();
const prisma = new PrismaClient();

router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { date } = req.query;
    const userId = req.userId!;

    const targetDate = date ? new Date(date as string) : new Date();
    targetDate.setHours(0, 0, 0, 0);

    // Get today's logs
    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    const todayLogs = await prisma.foodLog.findMany({
      where: {
        userId,
        date: { gte: targetDate, lte: endOfDay },
      },
      include: { food: true },
    });

    const todayCalories = todayLogs.reduce((sum, log) => 
      sum + (log.food.calories / 100) * log.grams, 0);
    const todayProtein = todayLogs.reduce((sum, log) => 
      sum + (log.food.protein / 100) * log.grams, 0);
    const todayCarbs = todayLogs.reduce((sum, log) => 
      sum + (log.food.carbs / 100) * log.grams, 0);
    const todayFat = todayLogs.reduce((sum, log) => 
      sum + (log.food.fat / 100) * log.grams, 0);

    // Get weekly data (last 14 days)
    const weekStart = new Date(targetDate);
    weekStart.setDate(weekStart.getDate() - 13);
    weekStart.setHours(0, 0, 0, 0);

    const weeklyLogs = await prisma.foodLog.findMany({
      where: {
        userId,
        date: { gte: weekStart, lte: endOfDay },
      },
      include: { food: true },
    });

    const dailyCalories: { [key: string]: number } = {};
    for (let i = 0; i < 14; i++) {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      const key = d.toISOString().split('T')[0];
      dailyCalories[key] = 0;
    }

    weeklyLogs.forEach(log => {
      const key = log.date.toISOString().split('T')[0];
      if (dailyCalories[key] !== undefined) {
        dailyCalories[key] += (log.food.calories / 100) * log.grams;
      }
    });

    const weeklyData = Object.entries(dailyCalories).map(([dateStr, calories]) => {
      const d = new Date(dateStr);
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const dayNum = d.getDate();
      return {
        date: `${dayName} ${dayNum}`,
        calories: Math.round(calories),
        avg7d: 0, // Will calculate below
      };
    });

    // Calculate 7-day moving average
    for (let i = 0; i < weeklyData.length; i++) {
      const slice = weeklyData.slice(Math.max(0, i - 6), i + 1);
      const avg = slice.reduce((s, d) => s + d.calories, 0) / slice.length;
      weeklyData[i].avg7d = Math.round(avg);
    }

    // Get weight data (last 30 days)
    const weightStart = new Date(targetDate);
    weightStart.setDate(weightStart.getDate() - 29);
    weightStart.setHours(0, 0, 0, 0);

    const weightData = await prisma.weightLog.findMany({
      where: {
        userId,
        date: { gte: weightStart, lte: endOfDay },
      },
      orderBy: { date: 'asc' },
    });

    res.json({
      todayCalories: Math.round(todayCalories),
      todayMacros: {
        protein: Math.round(todayProtein),
        carbs: Math.round(todayCarbs),
        fat: Math.round(todayFat),
      },
      weeklyData,
      weightData: weightData.map(w => ({
        date: w.date.toISOString().split('T')[0],
        weight: w.weight,
      })),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch dashboard' });
  }
});

export default router;
