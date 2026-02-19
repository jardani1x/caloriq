# Caloriq - Calorie Tracker App

A full-stack calorie tracking application with a React frontend and Express backend.

## Features

- 📊 **Dashboard** - View daily calorie summary and progress
- 🍽️ **Food Logging** - Log meals and track calories
- ⚖️ **Weight Tracking** - Track weight over time
- ⚙️ **Profile Settings** - Manage your account
- 🔑 **API Keys** - Configure LLM integration for AI-powered features

## Tech Stack

- **Frontend**: React 18, React Router, Zustand, Recharts, TailwindCSS
- **Backend**: Express, JWT Auth, Prisma ORM
- **Database**: SQLite (default)

## Prerequisites

- Node.js 18+
- npm or yarn

## Getting Started

### 1. Clone and Install

```bash
# Install client dependencies
cd client && npm install

# Install server dependencies
cd ../server && npm install
```

### 2. Configure Environment

```bash
# Copy the example environment file
cp .env.example .env
```

Edit `.env` and set your values:

```
# Server
PORT=3001
DATABASE_URL="file:./dev.db"
JWT_SECRET=your-super-secret-jwt-key-change-in-production

# Client (optional - for LLM features)
VITE_LLM_API_KEY=your-api-key
```

### 3. Setup Database

```bash
cd server

# Push database schema
npm run db:push

# (Optional) Seed with sample data
npm run db:seed
```

### 4. Run the App

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

### 5. Access the App

Open http://localhost:5173 in your browser.

## Project Structure

```
caloriq/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── hooks/          # Custom React hooks
│   │   ├── store/          # Zustand state management
│   │   ├── services/       # API client
│   │   └── types/          # TypeScript types
│   └── vite.config.ts      # Vite configuration
│
└── server/                 # Express backend
    ├── src/
    │   ├── routes/         # API route handlers
    │   ├── middleware/     # Express middleware
    │   └── index.ts        # Server entry point
    └── prisma/
        └── schema.prisma   # Database schema
```

## API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/logout` | Logout user |
| GET | `/api/dashboard` | Get dashboard data |
| GET | `/api/food` | Get food entries |
| POST | `/api/food` | Create food entry |
| GET | `/api/weight` | Get weight entries |
| POST | `/api/weight` | Create weight entry |

## License

MIT
