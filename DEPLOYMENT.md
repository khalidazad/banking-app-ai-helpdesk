# Deployment Guide — Banking App with AI Helpdesk

## Overview

This app has two parts deployed separately:
- **Frontend** (Next.js) → Vercel
- **Backend** (Express + RAG) → Render

## Step 1 — Push to GitHub

```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/YOUR_USERNAME/banking-app.git
git push -u origin main
```

## Step 2 — Set up Neon Database

1. Go to neon.tech → Create Project
2. Copy the connection string (postgresql://...?sslmode=require)
3. Run locally first:
```bash
cd backend
cp .env.example .env   # fill in values
npm install
npx prisma generate
npx prisma migrate deploy
node src/db/seed.js    # creates demo users
npm run ingest         # embeds docs into Pinecone
```

## Step 3 — Deploy Backend to Render

1. render.com → New → Web Service
2. Connect your GitHub repo
3. Settings:
   - Root Directory: `backend`
   - Build Command: `npm install --legacy-peer-deps && npx prisma generate && npx prisma migrate deploy`
   - Start Command: `npm start`
4. Environment Variables:

| Variable | Value |
|---|---|
| NODE_ENV | production |
| PORT | 3000 |
| DATABASE_URL | your Neon connection string |
| PINECONE_API_KEY | your Pinecone key |
| PINECONE_INDEX | banking-helpdesk |
| EMBEDDING_PROVIDER | huggingface |
| HUGGINGFACE_API_KEY | your HF token |
| GROQ_API_KEY | your Groq key |
| JWT_SECRET | a long random string (use: `node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"`) |
| JWT_EXPIRES_IN | 24h |
| ALLOWED_ORIGIN | * (update after Vercel deploy) |

5. Click Create Web Service

## Step 4 — Deploy Frontend to Vercel

1. vercel.com → New Project → Import your repo
2. **Root Directory: `frontend`** (critical!)
3. Environment Variable:
   - `NEXT_PUBLIC_API_URL` = your Render URL
4. Deploy

## Step 5 — Lock down CORS

Once Vercel gives you a URL:
1. Go to Render → Environment → update `ALLOWED_ORIGIN` to your Vercel URL
2. Render auto-redeploys

## Step 6 — Seed demo users on production

Run seed against your production Neon DB:
```bash
cd backend
# Make sure .env has your production DATABASE_URL
node src/db/seed.js
```

## Step 7 — Verify

```bash
API_URL=https://banking-app-api.onrender.com node src/utils/smokeTest.js
```

## Demo Users

| Email | Password | Role |
|---|---|---|
| john@securebank.com | password123 | Customer |
| sarah@securebank.com | password123 | Customer |
| admin@securebank.com | admin123 | Admin |
