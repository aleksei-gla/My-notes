# ZipParts - Repository Structure

## 📁 Repository Organization

```
ZipParts/
├── backend/                    # Backend API (Node.js + Express + TypeScript)
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── auth/
│   │   ├── utils/
│   │   ├── types/
│   │   ├── config/
│   │   └── errors/
│   ├── prisma/
│   │   └── schema.prisma
│   ├── Dockerfile
│   ├── Dockerfile.dev
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/                   # Frontend (React + Vite + TypeScript)
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── store/
│   │   ├── utils/
│   │   ├── types/
│   │   └── contexts/
│   ├── public/
│   ├── Dockerfile
│   ├── Dockerfile.dev
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.ts
│
├── packages/
│   └── shared-types/          # Shared TypeScript types and Prisma schema
│       ├── prisma/
│       │   └── schema.prisma
│       ├── src/
│       │   └── types/
│       └── package.json
│
├── docker/                     # Docker infrastructure and scripts
│   ├── nginx/
│   │   └── nginx.conf
│   ├── postgres/
│   │   └── init.sql
│   ├── redis/
│   │   └── redis.conf
│   └── scripts/
│       ├── docker-setup.sh
│       ├── docker-dev.sh
│       ├── migrate.sh
│       ├── seed.sh
│       ├── reset-db.sh
│       └── logs.sh
│
├── docker-compose.yml          # Main Docker Compose configuration
├── docker-compose.dev.yml      # Development override
├── .env.example                # Environment variables template
├── .gitignore
├── README.md
├── ARCHITECTURE.md
├── API_DESIGN.md
├── DATABASE_DESIGN.md
└── DOCKER_SETUP.md
```

## 🎯 Directory Purposes

### `/backend`
Complete Node.js backend API with:
- Express server
- TypeScript
- Prisma ORM
- Authentication (JWT, OAuth)
- All API endpoints
- Business logic and data access layers

### `/frontend`
Complete React frontend application with:
- React 18 + TypeScript
- Vite build tool
- TailwindCSS
- React Router
- React Query
- All pages and components

### `/packages/shared-types`
Shared code between backend and frontend:
- TypeScript type definitions
- Prisma schema (if shared)
- Common interfaces and types

### `/docker`
Docker infrastructure and configuration:
- Nginx reverse proxy config
- PostgreSQL initialization scripts
- Redis configuration
- Helper scripts for Docker operations

## 🔄 Migration from Old Structure

If migrating from the old structure:

```bash
# Backend moved from packages/api-gateway to backend/
# Frontend moved from packages/frontend to frontend/
# Infrastructure moved to docker/
# Shared types moved to packages/shared-types/
```

## 📝 Key Files

### Root Level
- `docker-compose.yml` - Main Docker configuration
- `.env.example` - Environment variables template
- `README.md` - Project overview

### Backend
- `backend/src/index.ts` - Entry point
- `backend/src/app.ts` - Express app
- `backend/prisma/schema.prisma` - Database schema

### Frontend
- `frontend/src/main.tsx` - Entry point
- `frontend/src/App.tsx` - Main app component
- `frontend/vite.config.ts` - Vite configuration

### Docker
- `docker/nginx/nginx.conf` - Nginx configuration
- `docker/scripts/*.sh` - Helper scripts

## 🚀 Quick Start

```bash
# 1. Copy environment file
cp .env.example .env

# 2. Start all services
docker compose up

# 3. Run migrations
docker compose exec backend npx prisma migrate deploy
```

## 📚 Documentation

- `ARCHITECTURE.md` - System architecture
- `API_DESIGN.md` - API specification
- `DATABASE_DESIGN.md` - Database design
- `DOCKER_SETUP.md` - Docker setup guide
- `BACKEND_IMPLEMENTATION.md` - Backend details
- `FRONTEND_IMPLEMENTATION.md` - Frontend details
