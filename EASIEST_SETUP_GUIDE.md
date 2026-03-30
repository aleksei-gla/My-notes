# 🚀 Easiest Setup Guide - From Zero to Running

Complete guide from choosing a server to running ZipParts.

---

## 📋 Step 1: Choose Your Server & Operating System

### Option A: Cloud Server (Recommended - Easiest)

**Best Choice: DigitalOcean Droplet**
- ✅ Easy to set up
- ✅ Good performance
- ✅ Affordable ($6-12/month)
- ✅ One-click setup

**Other Options:**
- **AWS EC2** - More complex, more features
- **Google Cloud** - Similar to AWS
- **Linode** - Simple like DigitalOcean
- **Vultr** - Fast and cheap

### Option B: Your Own Computer (For Testing)

- ✅ Free
- ✅ Good for development
- ⚠️ Not for production

---

## 🖥️ Step 2: Choose Operating System

### **Recommended: Ubuntu 22.04 LTS**

**Why Ubuntu?**
- ✅ Most tutorials use it
- ✅ Easy to use
- ✅ Great community support
- ✅ Works perfectly with Docker

**How to get Ubuntu:**
- **Cloud**: Select "Ubuntu 22.04" when creating server
- **Your Computer**: Download from ubuntu.com

---

## 💾 Step 3: Database Location Decision

### **Option 1: Same Server (Easiest - Recommended for Start)**

**Pros:**
- ✅ Simplest setup
- ✅ No extra costs
- ✅ Fast (same machine)
- ✅ Perfect for small/medium apps

**Cons:**
- ⚠️ If server crashes, database crashes too
- ⚠️ Limited by server resources

**When to use:** Starting out, small apps, testing

### **Option 2: Separate Database Server (Better for Production)**

**Pros:**
- ✅ More reliable
- ✅ Can scale separately
- ✅ Better backups

**Cons:**
- ⚠️ More complex setup
- ⚠️ Extra cost
- ⚠️ Network latency

**When to use:** Large apps, high traffic, production

### **Option 3: Managed Database (Easiest but Costs More)**

**Services:**
- **DigitalOcean Managed Database** - $15/month
- **AWS RDS** - $15-30/month
- **Google Cloud SQL** - Similar pricing

**Pros:**
- ✅ No setup needed
- ✅ Automatic backups
- ✅ Managed by provider

**Cons:**
- ⚠️ Costs more money
- ⚠️ Less control

---

## 🎯 **RECOMMENDED SETUP (Easiest)**

```
┌─────────────────────────────────────┐
│   DigitalOcean Droplet             │
│   Ubuntu 22.04 LTS                 │
│   $12/month (2GB RAM, 1 CPU)      │
│                                    │
│   ┌──────────────────────────┐    │
│   │  Docker Compose          │    │
│   │  ├─ PostgreSQL (DB)      │    │
│   │  ├─ Redis                 │    │
│   │  ├─ Backend API          │    │
│   │  ├─ Frontend             │    │
│   │  └─ Nginx                │    │
│   └──────────────────────────┘    │
└─────────────────────────────────────┘
```

**Everything on one server = Simplest!**

---

## 📝 Step 4: Create Your Server

### If Using DigitalOcean:

1. Go to https://www.digitalocean.com
2. Sign up (get $200 free credit)
3. Click "Create" → "Droplets"
4. Choose:
   - **Image**: Ubuntu 22.04 LTS
   - **Plan**: Basic ($12/month - 2GB RAM)
   - **Region**: Choose closest to you
   - **Authentication**: SSH Key (recommended) or Password
5. Click "Create Droplet"
6. Wait 1 minute for server to be ready
7. Copy your server IP address (e.g., `123.45.67.89`)

### If Using Your Computer:

- Install Ubuntu 22.04
- Make sure you have internet connection

---

## 🔐 Step 5: Connect to Your Server

### On Mac/Linux:
```bash
ssh root@YOUR_SERVER_IP
# Example: ssh root@123.45.67.89
```

### On Windows:
- Use **PuTTY** or **Windows Terminal**
- Enter: `root@YOUR_SERVER_IP`

**First time?** Type `yes` when asked about fingerprint.

---

## 🛠️ Step 6: Install Required Software (One Command!)

Copy and paste this entire block:

```bash
# Update system
apt update && apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sh get-docker.sh

# Install Docker Compose
apt install docker-compose-plugin -y

# Install Git
apt install git -y

# Add current user to docker group (if not root)
# usermod -aG docker $USER

# Verify installation
docker --version
docker compose version
```

**Wait 2-3 minutes** for everything to install.

---

## 📥 Step 7: Get Your Code on Server

```bash
# Create app directory
mkdir -p /home/app
cd /home/app

# Clone your repository
git clone YOUR_REPOSITORY_URL .
# OR if you don't have git repo yet:
# Upload files using SCP or SFTP

# Go to project directory
cd ZipParts
```

**Don't have Git repository?**
- Use **FileZilla** or **WinSCP** to upload files
- Or create files directly on server

---

## ⚙️ Step 8: Setup Environment File

```bash
# Create .env file
nano .env
```

**Copy this template** (press `Ctrl+Shift+V` to paste in nano):

```env
# Server Configuration
NODE_ENV=production

# Database (on same server)
POSTGRES_USER=zipparts
POSTGRES_PASSWORD=CHANGE_THIS_PASSWORD_123
POSTGRES_DB=zipparts_db
POSTGRES_PORT=5432

# Redis
REDIS_PORT=6379

# Backend
BACKEND_PORT=4000
PORT=4000

# Frontend
FRONTEND_PORT=3000

# Nginx
NGINX_PORT=80

# JWT Secrets (IMPORTANT: Change these!)
JWT_SECRET=your-super-secret-jwt-key-min-32-characters-long
JWT_REFRESH_SECRET=your-super-secret-refresh-key-min-32-characters-long
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# API URLs
VITE_API_URL=http://YOUR_SERVER_IP:4000/api/v1
CORS_ORIGIN=http://YOUR_SERVER_IP:3000

# Database URL (for backend)
DATABASE_URL=postgresql://zipparts:CHANGE_THIS_PASSWORD_123@postgres:5432/zipparts_db?schema=public
REDIS_URL=redis://redis:6379

# Email (Optional - for email verification)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password
EMAIL_FROM=noreply@zipparts.com

# OAuth (Optional - for Google/Facebook login)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=

# Stripe (Optional - for payments)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Important Changes:**
1. Replace `CHANGE_THIS_PASSWORD_123` with a strong password
2. Replace `YOUR_SERVER_IP` with your actual server IP
3. Change `JWT_SECRET` and `JWT_REFRESH_SECRET` to random strings (32+ characters)

**Save and exit:**
- Press `Ctrl+X`
- Press `Y` (yes)
- Press `Enter`

---

## 📋 Step 9: Copy Prisma Schema

```bash
# Make sure you're in project directory
cd /home/app/ZipParts

# Copy Prisma schema to backend
cp -r packages/shared-types/prisma backend/prisma
```

---

## 🐳 Step 10: Start Everything

```bash
# Build and start all services
docker compose up -d

# Wait 30 seconds for services to start
sleep 30

# Check if everything is running
docker compose ps
```

**You should see:**
```
NAME                  STATUS
zipparts-postgres     Up
zipparts-redis       Up
zipparts-backend      Up
zipparts-frontend     Up
zipparts-nginx        Up
```

---

## 🗄️ Step 11: Setup Database

```bash
# Run database migrations
docker compose exec backend npx prisma migrate deploy

# Generate Prisma client
docker compose exec backend npx prisma generate
```

**Wait 1-2 minutes** for migrations to complete.

---

## ✅ Step 12: Verify Everything Works

```bash
# Check backend health
curl http://localhost:4000/health

# Check all services
docker compose ps

# View logs if something wrong
docker compose logs -f
```

**Expected health response:**
```json
{"status":"ok","timestamp":"..."}
```

---

## 🌐 Step 13: Access Your Application

### From Your Computer Browser:

- **Frontend**: `http://YOUR_SERVER_IP:3000`
- **Backend API**: `http://YOUR_SERVER_IP:4000/api/v1`
- **Health Check**: `http://YOUR_SERVER_IP:4000/health`

**Example:** If your IP is `123.45.67.89`:
- Frontend: `http://123.45.67.89:3000`
- Backend: `http://123.45.67.89:4000/api/v1`

---

## 🔒 Step 14: Setup Firewall (Important!)

```bash
# Install UFW firewall
apt install ufw -y

# Allow SSH (important - do this first!)
ufw allow 22/tcp

# Allow HTTP
ufw allow 80/tcp

# Allow HTTPS (for later SSL setup)
ufw allow 443/tcp

# Allow your application ports
ufw allow 3000/tcp
ufw allow 4000/tcp

# Enable firewall
ufw enable

# Check status
ufw status
```

---

## 🎉 You're Done!

Your ZipParts application is now running!

### Quick Commands Reference:

```bash
# View logs
docker compose logs -f

# Restart everything
docker compose restart

# Stop everything
docker compose down

# Start again
docker compose up -d

# View database (GUI)
docker compose exec backend npx prisma studio
# Then open: http://YOUR_SERVER_IP:5555
```

---

## 🆘 Troubleshooting

### Can't access website?

1. **Check firewall:**
   ```bash
   ufw status
   ufw allow 3000/tcp
   ```

2. **Check services are running:**
   ```bash
   docker compose ps
   ```

3. **Check logs:**
   ```bash
   docker compose logs backend
   docker compose logs frontend
   ```

### Database errors?

```bash
# Restart database
docker compose restart postgres

# Check database logs
docker compose logs postgres

# Reset database (⚠️ deletes all data)
docker compose exec backend npx prisma migrate reset
```

### Port already in use?

```bash
# Find what's using the port
netstat -tulpn | grep :3000

# Kill the process or change port in .env
```

---

## 📊 What You Have Now

```
┌─────────────────────────────────────┐
│   Your Server (Ubuntu 22.04)       │
│   IP: YOUR_SERVER_IP                │
│                                    │
│   ✅ PostgreSQL Database           │
│   ✅ Redis Cache                   │
│   ✅ Backend API (Node.js)         │
│   ✅ Frontend (React)              │
│   ✅ Nginx (Reverse Proxy)         │
│                                    │
│   All running in Docker! 🐳        │
└─────────────────────────────────────┘
```

---

## 🚀 Next Steps (Optional)

1. **Setup Domain Name:**
   - Buy domain (e.g., zipparts.com)
   - Point DNS to your server IP
   - Update `.env` with domain name

2. **Setup SSL Certificate (HTTPS):**
   ```bash
   apt install certbot python3-certbot-nginx -y
   certbot --nginx -d yourdomain.com
   ```

3. **Setup Automatic Backups:**
   - Use `pg_dump` for database backups
   - Schedule with cron

4. **Monitor Your Server:**
   - Install monitoring tools
   - Setup email alerts

---

## 💰 Cost Summary

**DigitalOcean Setup:**
- Server: $12/month
- Domain: $12/year (optional)
- **Total: ~$12-15/month**

**Your Computer:**
- **Free!** (but not for production)

---

## ✅ Checklist

- [ ] Server created (Ubuntu 22.04)
- [ ] Connected via SSH
- [ ] Docker installed
- [ ] Code uploaded/cloned
- [ ] `.env` file created and configured
- [ ] Prisma schema copied
- [ ] Services started (`docker compose up -d`)
- [ ] Database migrations run
- [ ] Firewall configured
- [ ] Application accessible in browser
- [ ] Health check works

---

**Setup Time:** 15-30 minutes  
**Difficulty:** ⭐⭐☆☆☆ (Easy)  
**Cost:** $12-15/month

**Need help?** Check logs: `docker compose logs -f`

---

**🎉 Congratulations! Your ZipParts application is live!**
