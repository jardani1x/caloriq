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

  const targetDate = req.query.date ? new Date(req.query.date as string) : new Date();
  targetDate.setHours(0, 0, 0, 0);
  const endOfDay = new Date(targetDate);
  endOfDay.setHours(23, 59, 59, 999);

  // Today's logs
  const todayLogs = await prisma.foodLog.findMany({
    where: { userId, date: { gte: targetDate, lte: endOfDay } },
    include: { food: true },
  });

  const todayCalories = todayLogs.reduce((s, l) => s + (l.food.calories / 100) * l.grams, 0);
  const todayProtein = todayLogs.reduce((s, l) => s + (l.food.protein / 100) * l.grams, 0);
  const todayCarbs = todayLogs.reduce((s, l) => s + (l.food.carbs / 100) * l.grams, 0);
  const todayFat = todayLogs.reduce((s, l) => s + (l.food.fat / 100) * l.grams, 0);

  // Weekly data (14 days)
  const weekStart = new Date(targetDate);
  weekStart.setDate(weekStart.getDate() - 13);
  weekStart.setHours(0, 0, 0, 0);

  const weeklyLogs = await prisma.foodLog.findMany({
    where: { userId, date: { gte: weekStart, lte: endOfDay } },
    include: { food: true },
  });

  const dailyCalories: Record<string, number> = {};
  for (let i = 0; i < 14; i++) {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    dailyCalories[d.toISOString().split('T')[0]] = 0;
  }

  weeklyLogs.forEach(log => {
    const key = log.date.toISOString().split('T')[0];
    if (dailyCalories[key] !== undefined) {
      dailyCalories[key] += (log.food.calories / 100) * log.grams;
    }
  });

  const weeklyData = Object.entries(dailyCalories).map(([dateStr, calories]) => {
    const d = new Date(dateStr);
    return {
      date: `${d.toLocaleDateString('en-US', { weekday: 'short' })} ${d.getDate()}`,
      calories: Math.round(calories),
      avg7d: 0,
    };
  });

  // 7-day moving avg
  for (let i = 0; i < weeklyData.length; i++) {
    const slice = weeklyData.slice(Math.max(0, i - 6), i + 1);
    weeklyData[i].avg7d = Math.round(slice.reduce((s, d) => s + d.calories, 0) / slice.length);
  }

  // Weight data (30 days)
  const weightStart = new Date(targetDate);
  weightStart.setDate(weightStart.getDate() - 29);

  const weightData = await prisma.weightLog.findMany({
    where: { userId, date: { gte: weightStart, lte: endOfDay } },
    orderBy: { date: 'asc' },
  });

  return res.json({
    todayCalories: Math.round(todayCalories),
    todayMacros: { protein: Math.round(todayProtein), carbs: Math.round(todayCarbs), fat: Math.round(todayFat) },
    weeklyData,
    weightData: weightData.map(w => ({ date: w.date.toISOString().split('T')[0], weight: w.weight })),
  });
}
