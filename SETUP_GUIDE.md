# 🚀 ZipParts Setup Guide

Quick setup guide to get ZipParts running in minutes.

## Prerequisites

- **Docker Desktop** (recommended) OR **Docker Engine + Docker Compose**
- **Node.js 18+** (for local development)
- **Git**

---

## Method 1: Docker Setup (Recommended - Fastest)

### Step 1: Clone & Navigate
```bash
git clone <your-repo-url>
cd ZipParts
```

### Step 2: Create Environment File
```bash
cp .env.example .env
```

**Edit `.env` file** - Minimum required variables:
```env
# Database
POSTGRES_USER=zipparts
POSTGRES_PASSWORD=zipparts_password
POSTGRES_DB=zipparts_db

# JWT Secrets (change these!)
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this

# API URLs
VITE_API_URL=http://localhost:4000/api/v1
CORS_ORIGIN=http://localhost:3000
```

### Step 3: Start Services
```bash
docker compose up -d
```

This will start:
- ✅ PostgreSQL (port 5432)
- ✅ Redis (port 6379)
- ✅ Backend API (port 4000)
- ✅ Frontend (port 3000)
- ✅ Nginx (port 80)

### Step 4: Setup Prisma Schema
```bash
# Copy Prisma schema to backend (if not already linked)
cp -r packages/shared-types/prisma backend/prisma
```

### Step 5: Run Database Migrations
```bash
docker compose exec backend npx prisma migrate deploy
```

### Step 6: Generate Prisma Client
```bash
docker compose exec backend npx prisma generate
```

### Step 6: Access Application
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000/api/v1
- **Nginx Proxy**: http://localhost
- **Health Check**: http://localhost:4000/health

---

## Method 2: Local Development Setup

### Step 1: Clone & Navigate
```bash
git clone <your-repo-url>
cd ZipParts
```

### Step 2: Start Database Services (Docker)
```bash
# Start only PostgreSQL and Redis
docker compose up -d postgres redis
```

### Step 3: Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Copy Prisma schema from shared-types
cp -r ../packages/shared-types/prisma ./prisma

# Create .env file
cp .env.example .env

# Edit .env - Set DATABASE_URL:
# DATABASE_URL=postgresql://zipparts:zipparts_password@localhost:5432/zipparts_db?schema=public

# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate

# Start backend (development mode)
npm run dev
```

Backend will run on: **http://localhost:4000**

### Step 4: Setup Frontend

```bash
# Open new terminal
cd frontend

# Install dependencies
npm install

# Create .env file
echo "VITE_API_URL=http://localhost:4000/api/v1" > .env

# Start frontend (development mode)
npm run dev
```

Frontend will run on: **http://localhost:5173** (Vite default port)

---

## Quick Commands Reference

### Docker Commands
```bash
# Start all services
docker compose up -d

# Stop all services
docker compose down

# View logs
docker compose logs -f

# View specific service logs
docker compose logs -f backend
docker compose logs -f frontend

# Restart a service
docker compose restart backend

# Check service status
docker compose ps

# Access backend container shell
docker compose exec backend sh

# Run migrations
docker compose exec backend npx prisma migrate deploy

# Open Prisma Studio (database GUI)
docker compose exec backend npx prisma studio
```

### Local Development Commands

**Backend:**
```bash
cd backend
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run prisma:studio # Open Prisma Studio
```

**Frontend:**
```bash
cd frontend
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

---

## Troubleshooting

### Port Already in Use
```bash
# Check what's using the port
lsof -i :3000
lsof -i :4000
lsof -i :5432

# Kill the process or change ports in .env
```

### Database Connection Error
```bash
# Check if PostgreSQL is running
docker compose ps postgres

# Check logs
docker compose logs postgres

# Restart database
docker compose restart postgres
```

### Prisma Migration Issues
```bash
# Reset database (⚠️ deletes all data)
docker compose exec backend npx prisma migrate reset

# Create new migration
docker compose exec backend npx prisma migrate dev --name init
```

### Frontend Can't Connect to Backend
1. Check `VITE_API_URL` in `frontend/.env`
2. Ensure backend is running
3. Check CORS settings in backend `.env`
4. Check browser console for errors

### Docker Build Fails
```bash
# Clean Docker cache
docker compose build --no-cache

# Remove old containers
docker compose down -v
docker compose up -d
```

---

## Environment Variables

### Required Variables

**Backend (.env):**
```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# JWT
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret

# Redis
REDIS_URL=redis://localhost:6379

# CORS
CORS_ORIGIN=http://localhost:3000
```

**Frontend (.env):**
```env
VITE_API_URL=http://localhost:4000/api/v1
```

### Optional Variables

```env
# OAuth (for Google/Facebook login)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=

# Email (for email verification)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
EMAIL_FROM=noreply@zipparts.com

# Stripe (for payments)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
```

---

## First Time Setup Checklist

- [ ] Docker installed and running
- [ ] `.env` file created from `.env.example`
- [ ] Environment variables configured
- [ ] Docker services started (`docker compose up -d`)
- [ ] Database migrations run (`docker compose exec backend npx prisma migrate deploy`)
- [ ] Prisma Client generated (`docker compose exec backend npx prisma generate`)
- [ ] Frontend accessible at http://localhost:3000
- [ ] Backend health check passes at http://localhost:4000/health

---

## Verify Installation

### Check Backend Health
```bash
curl http://localhost:4000/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2026-03-10T..."
}
```

### Check Database Connection
```bash
docker compose exec backend npx prisma db pull
```

### Check Frontend
Open browser: http://localhost:3000
- Should see landing page
- No console errors

---

## Next Steps

1. **Create First User**: Register at http://localhost:3000/register
2. **Test API**: Use Postman/Thunder Client with http://localhost:4000/api/v1
3. **View Database**: Run `docker compose exec backend npx prisma studio`
4. **Read Documentation**: Check `ARCHITECTURE.md` and `API_DESIGN.md`

---

## Production Deployment

For production setup, see:
- `PRODUCTION_GUIDE_DETAILED.md` - Complete production guide
- `PRODUCTION_STEP_BY_STEP.md` - Step-by-step deployment
- `docker/docker-compose.prod.yml` - Production Docker Compose

---

## Need Help?

- Check logs: `docker compose logs -f`
- Database issues: `docker compose logs postgres`
- Backend issues: `docker compose logs backend`
- Frontend issues: Check browser console

---

**Setup Time**: ~5-10 minutes  
**Difficulty**: ⭐⭐☆☆☆ (Easy)
