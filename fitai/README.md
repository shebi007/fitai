# FitAI Monorepo

FitAI is an AI-powered fitness transformation app targeting web and mobile platforms with a shared backend API.

## Tech Stack

- Web: React + TailwindCSS
- Mobile: React Native (Expo)
- Backend: Node.js + Express + TypeScript
- Database: **MongoDB** (Mongoose) — same connection style as the legacy `server/` app at repo root
- Auth: JWT

## Prerequisites

- Node.js 18+
- MongoDB Atlas (or any MongoDB URI)
- npm

## Setup

1. Install dependencies from the monorepo root:
   - `cd fitai && npm install`
2. **Environment variables**
   - Preferred: `cp apps/backend/.env.example apps/backend/.env` and set `MONGO_URI` + `JWT_SECRET`.
   - If `apps/backend/.env` has no `MONGO_URI`, the backend will **automatically try** `../../server/.env` (repo root `server/.env`) for `MONGO_URI` / `PORT`. Add `JWT_SECRET` to `apps/backend/.env` (or export it in your shell) because the legacy server file may not define it.
3. Web env (optional in dev — Vite proxies `/api` to port 5001 by default so FitAI does not conflict with legacy `server/` on 5000):
   - `cp apps/web/.env.example apps/web/.env`
4. Start backend and web:
   - `npm run dev`

No Prisma migrations or PostgreSQL — users are stored in MongoDB (`User` collection).

## API Endpoints (Phase 1)

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/users/profile` (protected)
- `PUT /api/users/profile` (protected)
- `POST /api/onboarding/analyze` (protected)
- `GET /api/onboarding/analyze` (protected, same payload as POST — for dashboard refresh)
