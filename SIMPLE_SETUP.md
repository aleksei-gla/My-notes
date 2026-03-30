# 🎯 Simple Setup - Copy & Paste

## Step 1: Choose Server

**Best Choice:** DigitalOcean Droplet
- Ubuntu 22.04 LTS
- $12/month (2GB RAM)
- Everything on one server ✅

---

## Step 2: Connect to Server

```bash
ssh root@YOUR_SERVER_IP
```

---

## Step 3: Run Setup Script

```bash
# Download and run setup script
curl -fsSL https://raw.githubusercontent.com/YOUR_REPO/SERVER_SETUP_SCRIPT.sh -o setup.sh
bash setup.sh

# OR copy SERVER_SETUP_SCRIPT.sh to server and run:
bash SERVER_SETUP_SCRIPT.sh
```

**This installs:**
- ✅ Docker
- ✅ Docker Compose
- ✅ Git
- ✅ Firewall

---

## Step 4: Get Your Code

```bash
cd /home/app
git clone YOUR_REPO_URL ZipParts
cd ZipParts
cp -r packages/shared-types/prisma backend/prisma
```

---

## Step 5: Configure Environment

```bash
cp .env.example .env
nano .env
```

**Change these:**
- `POSTGRES_PASSWORD` = your password
- `JWT_SECRET` = random 32+ characters
- `JWT_REFRESH_SECRET` = random 32+ characters
- `YOUR_SERVER_IP` = your actual IP

**Save:** `Ctrl+X`, `Y`, `Enter`

---

## Step 6: Start Everything

```bash
docker compose up -d
sleep 30
docker compose exec backend npx prisma migrate deploy
```

---

## Step 7: Access

- **Frontend:** http://YOUR_SERVER_IP:3000
- **Backend:** http://YOUR_SERVER_IP:4000/api/v1

---

## ✅ Done!

**Check status:**
```bash
docker compose ps
```

**View logs:**
```bash
docker compose logs -f
```

---

**That's it!** 🎉

For detailed guide, see: `EASIEST_SETUP_GUIDE.md`
