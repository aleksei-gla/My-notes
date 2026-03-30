# ⚡ Quick Start - 3 Steps

Get ZipParts running in under 5 minutes!

## 🚀 Step 1: Clone & Setup Environment

```bash
# Clone repository
git clone <your-repo-url>
cd ZipParts

# Create environment file
cp .env.example .env
```

**Edit `.env`** - Set these minimum values:
```env
JWT_SECRET=change-this-secret-key
JWT_REFRESH_SECRET=change-this-refresh-secret
```

## 🐳 Step 2: Start with Docker

```bash
# Copy Prisma schema to backend
cp -r packages/shared-types/prisma backend/prisma

# Start all services
docker compose up -d

# Run database migrations
docker compose exec backend npx prisma migrate deploy
```

## ✅ Step 3: Access Application

- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:4000/api/v1
- **Health**: http://localhost:4000/health

---

## 🛑 Stop Services

```bash
docker compose down
```

---

## 📚 More Details

See `SETUP_GUIDE.md` for:
- Local development setup
- Troubleshooting
- Environment variables
- Production deployment

---

**That's it!** 🎉
