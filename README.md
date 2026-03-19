# Banking App — with Embedded AI Helpdesk

A full-stack banking application with SSO authentication and an embedded RAG-powered AI helpdesk widget.

## Architecture

```
banking-app/
├── frontend/   Next.js banking app with SSO login + AI chat widget
├── backend/    Express RAG API (Pinecone + Groq + Neon)
├── render.yaml Render deployment config
└── vercel.json Vercel deployment config
```

## Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js 14, React, CSS Modules |
| Auth | JWT-based SSO (demo users included) |
| AI Backend | Express, LangChain, Groq Llama 3.1 |
| Embeddings | HuggingFace all-MiniLM-L6-v2 |
| Vector Store | Pinecone |
| Database | Neon PostgreSQL + Prisma |
| Deploy | Vercel (frontend) + Render (backend) |

## Quick Start

See DEPLOYMENT.md for full deployment instructions.

```bash
# Backend
cd backend && cp .env.example .env
npm install && npx prisma generate && npx prisma migrate deploy
npm run ingest
npm run dev

# Frontend (new terminal)
cd frontend && cp .env.example .env.local
npm install && npm run dev
```

Open http://localhost:3001

## Demo Users

| Email | Password | Role |
|---|---|---|
| john@securebank.com | password123 | Customer |
| sarah@securebank.com | password123 | Customer |
| admin@securebank.com | admin123 | Admin |

## Live URLs (after deployment)
- Frontend: https://banking-app.vercel.app
- Backend: https://banking-app-api.onrender.com
