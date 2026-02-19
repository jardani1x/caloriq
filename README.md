# Caloriq - Calorie Tracker Web App

A production-ready calorie tracking web app with React frontend and serverless backend.

## Tech Stack

- **Frontend:** React 18 + TypeScript, Vite, TailwindCSS, Recharts
- **Backend:** Vercel Serverless Functions (Node.js)
- **Database:** PostgreSQL via Prisma ORM
- **Auth:** JWT (access + refresh tokens)

## Features

- 📊 Dashboard with calorie & macro charts
- 🍔 Food logging with search (database + AI)
- ⚖️ Weight tracking
- 🔑 LLM-powered food search (Gemini, OpenAI, Claude)
- 📱 Responsive design

## Quick Start (Local Dev)

```bash
# Install dependencies
npm install
cd client && npm install
cd ../server && npm install

# Setup database (PostgreSQL required)
# Create .env in server/:
# DATABASE_URL="postgresql://user:pass@localhost:5432/caloriq"

cd server && npx prisma db push && npx tsx prisma/seed.ts
cd ../client && npm run dev
```

## Deploy to Vercel (Recommended)

1. **Create a PostgreSQL database:**
   - Use [Neon](https://neon.tech) (free) or [Supabase](https://supabase.com)

2. **Deploy:**
   ```bash
   npm install -g vercel
   vercel
   ```

3. **Set environment variables in Vercel dashboard:**
   - `DATABASE_URL` - Your PostgreSQL connection string
   - `JWT_SECRET` - A secure random string
   - `REFRESH_SECRET` - Another secure random string

4. **Run migrations:**
   ```bash
   npx prisma migrate deploy
   # Or manually push: npx prisma db push
   ```

## Project Structure

```
/client          - React frontend
  /src
    /components - UI components
    /pages     - Page components
    /services  - API & LLM services
    /store     - Zustand state
    /types     - TypeScript types
/api             - Vercel API routes
/server          - Local Express server (optional)
/prisma          - Database schema & seeds
```

## License

MIT
