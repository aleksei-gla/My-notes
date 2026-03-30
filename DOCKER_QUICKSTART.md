# ZipParts - Docker Quick Start Guide

## 🚀 One-Command Setup

```bash
docker compose up
```

That's it! All services will start automatically.

## 📋 What Gets Started

1. **PostgreSQL** - Database (port 5432)
2. **Redis** - Cache and queues (port 6379)
3. **Backend** - API server (port 4000)
4. **Frontend** - React app (port 3000)
5. **Nginx** - Reverse proxy (port 80)

## 🔧 First Time Setup

### 1. Copy Environment File

```bash
cp .env.example .env
```

### 2. Start Services

```bash
docker compose up -d
```

### 3. Run Migrations

```bash
docker compose exec backend npx prisma migrate deploy
```

### 4. Access Application

- Frontend: http://localhost:3000
- Backend API: http://localhost:4000/api/v1
- Nginx Proxy: http://localhost

## 📝 Common Commands

```bash
# Start services
docker compose up -d

# Stop services
docker compose down

# View logs
docker compose logs -f

# Restart a service
docker compose restart backend

# Run migrations
docker compose exec backend npx prisma migrate deploy

# Access database
docker compose exec postgres psql -U zipparts -d zipparts_db
```

## 🐛 Troubleshooting

### Services won't start?

```bash
# Check logs
docker compose logs

# Rebuild images
docker compose build --no-cache

# Remove and recreate
docker compose down -v
docker compose up -d
```

### Port conflicts?

Edit `.env` and change ports:
```bash
FRONTEND_PORT=3001
BACKEND_PORT=4001
```

## 📚 Full Documentation

See `DOCKER_SETUP.md` for complete documentation.
