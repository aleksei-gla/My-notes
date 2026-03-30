# 🎯 START HERE - ZipParts Setup

## ⚡ Quick Start (3 Steps)

### 1️⃣ Clone & Setup
```bash
git clone <repo-url>
cd ZipParts
cp .env.example .env
# Edit .env - set JWT_SECRET and JWT_REFRESH_SECRET
```

### 2️⃣ Copy Prisma Schema & Start Docker
```bash
cp -r packages/shared-types/prisma backend/prisma
docker compose up -d
docker compose exec backend npx prisma migrate deploy
```

### 3️⃣ Access Application
- 🌐 **Frontend**: http://localhost:3000
- 🔌 **Backend**: http://localhost:4000/api/v1
- ❤️ **Health**: http://localhost:4000/health

---

## 📋 What Gets Started?

```
┌─────────────────────────────────────────┐
│         Docker Services                 │
├─────────────────────────────────────────┤
│  ✅ PostgreSQL  →  localhost:5432      │
│  ✅ Redis       →  localhost:6379      │
│  ✅ Backend     →  localhost:4000      │
│  ✅ Frontend    →  localhost:3000      │
│  ✅ Nginx       →  localhost:80        │
└─────────────────────────────────────────┘
```

---

## 🛠️ Common Commands

```bash
# Start services
docker compose up -d

# Stop services
docker compose down

# View logs
docker compose logs -f

# Restart backend
docker compose restart backend

# Database migrations
docker compose exec backend npx prisma migrate deploy

# Open database GUI
docker compose exec backend npx prisma studio
```

---

## 📚 Documentation

- **Quick Start**: `QUICK_START.md` - 3-step setup
- **Full Setup**: `SETUP_GUIDE.md` - Detailed guide
- **Architecture**: `ARCHITECTURE.md` - System design
- **API Docs**: `API_DESIGN.md` - API endpoints
- **Production**: `PRODUCTION_GUIDE_DETAILED.md` - Deploy guide

---

## ⚠️ Troubleshooting

**Port in use?**
```bash
# Change ports in .env or kill process
lsof -i :3000
```

**Database error?**
```bash
docker compose logs postgres
docker compose restart postgres
```

**Can't connect?**
- Check `.env` file exists
- Verify services are running: `docker compose ps`
- Check logs: `docker compose logs -f`

---

## ✅ Verification Checklist

- [ ] Docker is running
- [ ] `.env` file created
- [ ] Prisma schema copied to `backend/prisma/`
- [ ] Services started (`docker compose up -d`)
- [ ] Migrations run (`docker compose exec backend npx prisma migrate deploy`)
- [ ] Frontend loads: http://localhost:3000
- [ ] Backend health check: http://localhost:4000/health

---

**Setup Time**: ~5 minutes  
**Ready?** → See `SETUP_GUIDE.md` for details! 🚀
