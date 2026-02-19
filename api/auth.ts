import { VercelRequest, VercelResponse } from '@vercel/node';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import cookieParser from 'cookie-parser';

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-prod';
const REFRESH_SECRET = process.env.REFRESH_SECRET || 'dev-refresh-secret';

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Parse cookies manually since cookie-parser doesn't work the same in serverless
  const cookies = req.headers.cookie?.split(';').reduce((acc, c) => {
    const [k, v] = c.trim().split('=');
    acc[k] = v;
    return acc;
  }, {} as Record<string, string>) || {};

  if (req.method === 'POST' && req.url === '/register') {
    const { email, password } = req.body;
    
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(400).json({ error: 'Email exists' });

    const hash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, passwordHash: hash, settings: { create: {} } }
    });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '15m' });
    const refresh = jwt.sign({ userId: user.id }, REFRESH_SECRET, { expiresIn: '7d' });

    res.setHeader('Set-Cookie', `refreshToken=${refresh}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800`);
    return res.json({ accessToken: token, user: { id: user.id, email: user.email } });
  }

  if (req.method === 'POST' && req.url === '/login') {
    const { email, password } = req.body;
    
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '15m' });
    const refresh = jwt.sign({ userId: user.id }, REFRESH_SECRET, { expiresIn: '7d' });

    res.setHeader('Set-Cookie', `refreshToken=${refresh}; HttpOnly; SameSite=Lax; Path=/; Max-Age=604800`);
    return res.json({ accessToken: token, user: { id: user.id, email: user.email } });
  }

  if (req.method === 'POST' && req.url === '/refresh') {
    const refreshToken = cookies.refreshToken;
    if (!refreshToken) return res.status(401).json({ error: 'No token' });

    try {
      const decoded = jwt.verify(refreshToken, REFRESH_SECRET) as { userId: string };
      const token = jwt.sign({ userId: decoded.userId }, JWT_SECRET, { expiresIn: '15m' });
      return res.json({ accessToken: token });
    } catch {
      return res.status(401).json({ error: 'Invalid token' });
    }
  }

  if (req.method === 'POST' && req.url === '/logout') {
    res.setHeader('Set-Cookie', 'refreshToken=; HttpOnly; Path=/; Max-Age=0');
    return res.json({ success: true });
  }

  return res.status(404).json({ error: 'Not found' });
}
