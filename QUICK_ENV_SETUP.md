# ⚡ Quick .env Setup - Copy & Paste

## Option 1: Create .env File Directly (Easiest)

Run this on your server:

```bash
cat > .env << 'ENVFILE'
# ============================================================================
# ZipParts Environment Configuration
# ============================================================================

NODE_ENV=production

# Database
POSTGRES_USER=zipparts
POSTGRES_PASSWORD=change_this_password_123
POSTGRES_DB=zipparts_db
POSTGRES_PORT=5432
DATABASE_URL=postgresql://zipparts:change_this_password_123@postgres:5432/zipparts_db?schema=public

# Redis
REDIS_URL=redis://redis:6379
REDIS_PORT=6379

# Ports
PORT=4000
BACKEND_PORT=4000
FRONTEND_PORT=3000
NGINX_PORT=80

# JWT Authentication (IMPORTANT: Change these!)
JWT_SECRET=change_this_jwt_secret_min_32_characters_long
JWT_REFRESH_SECRET=change_this_refresh_secret_min_32_characters_long
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# API URLs (Replace YOUR_SERVER_IP with your actual server IP)
VITE_API_URL=http://YOUR_SERVER_IP:4000/api/v1
CORS_ORIGIN=http://YOUR_SERVER_IP:3000

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
EMAIL_FROM=noreply@zipparts.com

# OAuth (Optional)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=

# Stripe (Optional)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
ENVFILE
```

Then edit it:
```bash
nano .env
```

---

## Option 2: Use Nano Editor

```bash
nano .env
```

Then paste this content:

```env
NODE_ENV=production

POSTGRES_USER=zipparts
POSTGRES_PASSWORD=change_this_password_123
POSTGRES_DB=zipparts_db
POSTGRES_PORT=5432
DATABASE_URL=postgresql://zipparts:change_this_password_123@postgres:5432/zipparts_db?schema=public

REDIS_URL=redis://redis:6379
REDIS_PORT=6379

PORT=4000
BACKEND_PORT=4000
FRONTEND_PORT=3000
NGINX_PORT=80

JWT_SECRET=change_this_jwt_secret_min_32_characters_long
JWT_REFRESH_SECRET=change_this_refresh_secret_min_32_characters_long
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

VITE_API_URL=http://YOUR_SERVER_IP:4000/api/v1
CORS_ORIGIN=http://YOUR_SERVER_IP:3000

SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
EMAIL_FROM=noreply@zipparts.com

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**Save:** `Ctrl+X`, then `Y`, then `Enter`

---

## ⚠️ IMPORTANT: Change These Values

After creating the file, edit it:

```bash
nano .env
```

**Replace:**
1. `YOUR_SERVER_IP` → Your actual server IP (e.g., `123.45.67.89`)
2. `change_this_password_123` → Strong password for database
3. `change_this_jwt_secret_min_32_characters_long` → Random 32+ character string
4. `change_this_refresh_secret_min_32_characters_long` → Random 32+ character string

**Quick password generator:**
```bash
# Generate random passwords
openssl rand -base64 32
```

---

## ✅ Verify

```bash
# Check file was created
ls -la .env

# View contents
cat .env
```

---

## 🎯 Next Steps

After creating `.env`:

1. ✅ Replace YOUR_SERVER_IP
2. ✅ Change passwords
3. ✅ Copy Prisma schema: `cp -r packages/shared-types/prisma backend/prisma`
4. ✅ Start services: `docker compose up -d`
5. ✅ Run migrations: `docker compose exec backend npx prisma migrate deploy`
