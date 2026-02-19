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

  // GET /api/settings
  if (req.method === 'GET') {
    const settings = await prisma.userSettings.findUnique({ where: { userId } });
    return res.json(settings || { weightUnit: 'kg', calorieGoal: 2000, proteinGoal: 150, carbGoal: 200, fatGoal: 65 });
  }

  // PUT /api/settings
  if (req.method === 'PUT') {
    const { weightUnit, calorieGoal, proteinGoal, carbGoal, fatGoal } = req.body;
    const settings = await prisma.userSettings.upsert({
      where: { userId },
      update: { weightUnit, calorieGoal, proteinGoal, carbGoal, fatGoal },
      create: { userId, weightUnit: weightUnit || 'kg', calorieGoal: calorieGoal || 2000, proteinGoal: proteinGoal || 150, carbGoal: carbGoal || 200, fatGoal: fatGoal || 65 },
    });
    return res.json(settings);
  }

  return res.status(404).json({ error: 'Not found' });
}
