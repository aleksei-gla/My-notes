# ZipParts - Production Deployment Guide

Complete guide for deploying ZipParts to production.

## 📋 Table of Contents

1. [Prerequisites](#prerequisites)
2. [Server Preparation](#server-preparation)
3. [Environment Configuration](#environment-configuration)
4. [Database Setup](#database-setup)
5. [SSL/HTTPS Setup](#sslhttps-setup)
6. [Docker Production Deployment](#docker-production-deployment)
7. [Manual Deployment](#manual-deployment)
8. [Security Hardening](#security-hardening)
9. [Monitoring & Logging](#monitoring--logging)
10. [Backup Strategy](#backup-strategy)
11. [Scaling Considerations](#scaling-considerations)
12. [CI/CD Pipeline](#cicd-pipeline)

---

## 1. Prerequisites

### Server Requirements

**Minimum Specifications:**
- **CPU**: 2+ cores
- **RAM**: 4GB+ (8GB recommended)
- **Storage**: 50GB+ SSD
- **OS**: Ubuntu 22.04 LTS or similar Linux distribution

**Recommended Cloud Providers:**
- AWS EC2
- Google Cloud Platform (GCP)
- DigitalOcean
- Azure
- Linode

### Software Requirements

- Docker 20.10+
- Docker Compose 2.0+
- Git
- Nginx (if not using Docker)
- PostgreSQL 15+ (if not using Docker)
- Redis 7+ (if not using Docker)

---

## 2. Server Preparation

### Step 1: Initial Server Setup

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Install essential tools
sudo apt install -y curl wget git ufw fail2ban

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Verify installation
docker --version
docker compose version
```

### Step 2: Firewall Configuration

```bash
# Enable UFW firewall
sudo ufw enable

# Allow SSH
sudo ufw allow 22/tcp

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow application ports (if needed)
sudo ufw allow 3000/tcp  # Frontend
sudo ufw allow 4000/tcp  # Backend

# Check status
sudo ufw status
```

### Step 3: Create Application User

```bash
# Create dedicated user for application
sudo adduser --disabled-password --gecos "" zipparts
sudo usermod -aG docker zipparts

# Switch to application user
sudo su - zipparts
```

### Step 4: Setup Application Directory

```bash
# Create application directory
mkdir -p /home/zipparts/app
cd /home/zipparts/app

# Clone repository
git clone <your-repository-url> .
# Or upload files via SCP/SFTP
```

---

## 3. Environment Configuration

### Step 1: Create Production Environment File

```bash
cd /home/zipparts/app
cp .env.example .env.production
nano .env.production
```

### Step 2: Configure Production Variables

```bash
# Server Configuration
NODE_ENV=production

# Database Configuration
POSTGRES_USER=zipparts_prod
POSTGRES_PASSWORD=<STRONG_RANDOM_PASSWORD>
POSTGRES_DB=zipparts_prod
POSTGRES_PORT=5432

# Backend Configuration
BACKEND_PORT=4000
JWT_SECRET=<GENERATE_STRONG_SECRET>
JWT_REFRESH_SECRET=<GENERATE_STRONG_SECRET>
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# Frontend Configuration
FRONTEND_PORT=3000
VITE_API_URL=https://api.yourdomain.com/api/v1

# OAuth Configuration (Production credentials)
GOOGLE_CLIENT_ID=<PRODUCTION_GOOGLE_CLIENT_ID>
GOOGLE_CLIENT_SECRET=<PRODUCTION_GOOGLE_CLIENT_SECRET>
FACEBOOK_APP_ID=<PRODUCTION_FACEBOOK_APP_ID>
FACEBOOK_APP_SECRET=<PRODUCTION_FACEBOOK_APP_SECRET>

# Email Configuration (Production SMTP)
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=<SENDGRID_USERNAME>
SMTP_PASSWORD=<SENDGRID_API_KEY>
EMAIL_FROM=noreply@yourdomain.com

# Stripe (Production keys)
STRIPE_SECRET_KEY=sk_live_<YOUR_LIVE_KEY>
STRIPE_WEBHOOK_SECRET=whsec_<YOUR_WEBHOOK_SECRET>

# CORS
CORS_ORIGIN=https://yourdomain.com

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# Redis
REDIS_URL=redis://redis:6379
```

### Step 3: Generate Secure Secrets

```bash
# Generate JWT secrets
openssl rand -base64 32  # For JWT_SECRET
openssl rand -base64 32  # For JWT_REFRESH_SECRET

# Generate database password
openssl rand -base64 24  # For POSTGRES_PASSWORD
```

### Step 4: Set File Permissions

```bash
# Secure environment file
chmod 600 .env.production

# Set ownership
chown -R zipparts:zipparts /home/zipparts/app
```

---

## 4. Database Setup

### Option A: Using Docker (Recommended)

The database will be automatically set up with Docker Compose.

### Option B: External Managed Database

**AWS RDS / Google Cloud SQL:**

```bash
# Update DATABASE_URL in .env.production
DATABASE_URL=postgresql://user:password@your-rds-endpoint:5432/zipparts_prod?sslmode=require
```

**Benefits:**
- Automatic backups
- High availability
- Managed scaling
- Security patches

---

## 5. SSL/HTTPS Setup

### Option A: Let's Encrypt (Free SSL)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Stop Nginx if running
sudo systemctl stop nginx

# Generate certificates
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com -d api.yourdomain.com

# Certificates will be stored in:
# /etc/letsencrypt/live/yourdomain.com/
```

### Option B: Cloudflare SSL (Easiest)

1. Add your domain to Cloudflare
2. Update DNS records to point to your server
3. Enable SSL/TLS encryption mode: **Full (strict)**
4. Cloudflare handles SSL automatically

### Update Nginx Configuration

```nginx
# /etc/nginx/sites-available/zipparts
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers HIGH:!aNULL:!MD5;
    ssl_prefer_server_ciphers on;

    # Frontend
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }

    # Backend API
    location /api {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# API subdomain
server {
    listen 443 ssl http2;
    server_name api.yourdomain.com;

    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://localhost:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/zipparts /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx

# Auto-renewal
sudo certbot renew --dry-run
```

---

## 6. Docker Production Deployment

### Step 1: Create Production Docker Compose

```bash
cd /home/zipparts/app
cp docker-compose.yml docker-compose.prod.yml
nano docker-compose.prod.yml
```

### Step 2: Update Production Compose File

```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    restart: always
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    volumes:
      - postgres_data:/var/lib/postgresql/data
      - ./docker/postgres/init.sql:/docker-entrypoint-initdb.d/init.sql
    networks:
      - zipparts-network
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${POSTGRES_USER}"]
      interval: 10s
      timeout: 5s
      retries:5

  redis:
    image: redis:7-alpine
    restart: always
    volumes:
      - redis_data:/data
      - ./docker/redis/redis.conf:/usr/local/etc/redis/redis.conf
    command: redis-server /usr/local/etc/redis/redis.conf
    networks:
      - zipparts-network

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    restart: always
    env_file:
      - .env.production
    ports:
      - "127.0.0.1:4000:4000"  # Only bind to localhost
    depends_on:
      postgres:
        condition: service_healthy
      redis:
        condition: service_started
    networks:
      - zipparts-network
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile
    restart: always
    env_file:
      - .env.production
    ports:
      - "127.0.0.1:3000:3000"  # Only bind to localhost
    depends_on:
      - backend
    networks:
      - zipparts-network
    logging:
      driver: "json-file"
      options:
        max-size: "10m"
        max-file: "3"

volumes:
  postgres_data:
  redis_data:

networks:
  zipparts-network:
    driver: bridge
```

### Step 3: Build and Start Services

```bash
# Load production environment
export $(cat .env.production | xargs)

# Build images
docker compose -f docker-compose.prod.yml build --no-cache

# Start services
docker compose -f docker-compose.prod.yml up -d

# Check status
docker compose -f docker-compose.prod.yml ps

# View logs
docker compose -f docker-compose.prod.yml logs -f
```

### Step 4: Run Migrations

```bash
# Run database migrations
docker compose -f docker-compose.prod.yml exec backend npx prisma migrate deploy

# Generate Prisma Client (if needed)
docker compose -f docker-compose.prod.yml exec backend npx prisma generate
```

---

## 7. Manual Deployment (Without Docker)

### Backend Deployment

```bash
cd /home/zipparts/app/backend

# Install dependencies
npm ci --production

# Build TypeScript
npm run build

# Generate Prisma Client
npx prisma generate

# Run migrations
npx prisma migrate deploy

# Setup PM2 process manager
npm install -g pm2
pm2 start dist/index.js --name zipparts-backend
pm2 save
pm2 startup
```

### Frontend Deployment

```bash
cd /home/zipparts/app/frontend

# Install dependencies
npm ci

# Build for production
npm run build

# Copy build to Nginx directory
sudo cp -r dist/* /var/www/zipparts/

# Update Nginx config to serve static files
sudo nano /etc/nginx/sites-available/zipparts
```

---

## 8. Security Hardening

### Step 1: Update System Regularly

```bash
# Setup automatic security updates
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

### Step 2: Configure Fail2Ban

```bash
# Create jail for Nginx
sudo nano /etc/fail2ban/jail.local
```

```ini
[nginx-limit-req]
enabled = true
port = http,https
filter = nginx-limit-req
logpath = /var/log/nginx/error.log
maxretry = 10

[nginx-botsearch]
enabled = true
port = http,https
filter = nginx-botsearch
logpath = /var/log/nginx/access.log
maxretry = 2
```

```bash
sudo systemctl restart fail2ban
```

### Step 3: Secure Database

```bash
# Change default PostgreSQL port (optional)
# Edit postgresql.conf
# Change default port from 5432

# Restrict database access
# Edit pg_hba.conf to only allow local connections
```

### Step 4: Environment Variables Security

```bash
# Never commit .env files
echo ".env*" >> .gitignore

# Use secrets management (AWS Secrets Manager, HashiCorp Vault)
# Or use environment variables in CI/CD
```

### Step 5: Docker Security

```bash
# Run containers as non-root user (already configured)
# Limit container resources
# Use Docker secrets for sensitive data
# Regularly update base images
```

---

## 9. Monitoring & Logging

### Setup Logging

```bash
# Docker logging (already configured in docker-compose.prod.yml)
# Logs are stored in: /var/lib/docker/containers/

# Setup log rotation
sudo nano /etc/logrotate.d/docker-containers
```

```
/var/lib/docker/containers/*/*.log {
    rotate 7
    daily
    compress
    size=10M
    missingok
    delaycompress
    copytruncate
}
```

### Application Monitoring

**Option 1: PM2 Monitoring (if not using Docker)**

```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

**Option 2: Application Insights**

- Sentry for error tracking
- New Relic for performance monitoring
- Datadog for infrastructure monitoring

### Health Checks

```bash
# Setup health check script
nano /home/zipparts/app/health-check.sh
```

```bash
#!/bin/bash
BACKEND_URL="http://localhost:4000/health"
FRONTEND_URL="http://localhost:3000/health"

BACKEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" $BACKEND_URL)
FRONTEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" $FRONTEND_URL)

if [ $BACKEND_STATUS -eq 200 ] && [ $FRONTEND_STATUS -eq 200 ]; then
    exit 0
else
    exit 1
fi
```

```bash
chmod +x health-check.sh

# Add to cron for monitoring
crontab -e
# Add: */5 * * * * /home/zipparts/app/health-check.sh
```

---

## 10. Backup Strategy

### Database Backups

```bash
# Create backup script
nano /home/zipparts/app/backup-db.sh
```

```bash
#!/bin/bash
BACKUP_DIR="/home/zipparts/backups"
DATE=$(date +%Y%m%d_%H%M%S)
FILENAME="zipparts_db_$DATE.sql"

mkdir -p $BACKUP_DIR

# Backup database
docker compose -f docker-compose.prod.yml exec -T postgres pg_dump -U zipparts_prod zipparts_prod > $BACKUP_DIR/$FILENAME

# Compress backup
gzip $BACKUP_DIR/$FILENAME

# Keep only last 30 days
find $BACKUP_DIR -name "*.gz" -mtime +30 -delete

# Upload to S3 (optional)
# aws s3 cp $BACKUP_DIR/$FILENAME.gz s3://your-backup-bucket/
```

```bash
chmod +x backup-db.sh

# Schedule daily backups
crontab -e
# Add: 0 2 * * * /home/zipparts/app/backup-db.sh
```

### Application Code Backups

```bash
# Use Git for version control
# Setup remote repository (GitHub, GitLab, Bitbucket)
git remote add origin <your-repo-url>
git push -u origin main
```

---

## 11. Scaling Considerations

### Horizontal Scaling

**Load Balancer Setup:**

```nginx
# /etc/nginx/nginx.conf
upstream backend {
    least_conn;
    server localhost:4000;
    server localhost:4001;  # Additional backend instance
    server localhost:4002;  # Additional backend instance
}

upstream frontend {
    least_conn;
    server localhost:3000;
    server localhost:3001;  # Additional frontend instance
}
```

### Database Scaling

- Use read replicas for read-heavy operations
- Connection pooling (PgBouncer)
- Consider managed database service

### Caching Strategy

- Redis for session storage
- CDN for static assets (Cloudflare, AWS CloudFront)
- Application-level caching

---

## 12. CI/CD Pipeline

### GitHub Actions Example

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.HOST }}
          username: ${{ secrets.USERNAME }}
          key: ${{ secrets.SSH_KEY }}
          script: |
            cd /home/zipparts/app
            git pull origin main
            docker compose -f docker-compose.prod.yml build
            docker compose -f docker-compose.prod.yml up -d
            docker compose -f docker-compose.prod.yml exec backend npx prisma migrate deploy
```

---

## 📋 Production Checklist

### Pre-Deployment

- [ ] Server provisioned and configured
- [ ] Firewall rules configured
- [ ] SSL certificates installed
- [ ] Environment variables set
- [ ] Database migrations ready
- [ ] Domain DNS configured
- [ ] OAuth credentials configured
- [ ] Email service configured
- [ ] Payment gateway configured
- [ ] Backup strategy in place

### Deployment

- [ ] Code deployed to server
- [ ] Docker images built
- [ ] Services started
- [ ] Migrations run
- [ ] Health checks passing
- [ ] SSL working
- [ ] Domain accessible

### Post-Deployment

- [ ] Monitoring configured
- [ ] Logging configured
- [ ] Backups tested
- [ ] Security hardened
- [ ] Performance tested
- [ ] Documentation updated

---

## 🚨 Emergency Procedures

### Rollback

```bash
# Rollback to previous version
cd /home/zipparts/app
git checkout <previous-commit>
docker compose -f docker-compose.prod.yml build
docker compose -f docker-compose.prod.yml up -d
```

### Restore Database

```bash
# Restore from backup
gunzip < backup_file.sql.gz | docker compose -f docker-compose.prod.yml exec -T postgres psql -U zipparts_prod zipparts_prod
```

### Service Restart

```bash
# Restart all services
docker compose -f docker-compose.prod.yml restart

# Restart specific service
docker compose -f docker-compose.prod.yml restart backend
```

---

## 📞 Support & Maintenance

### Regular Maintenance Tasks

- **Weekly**: Review logs, check disk space
- **Monthly**: Update dependencies, security patches
- **Quarterly**: Review and optimize database
- **Annually**: Security audit, performance review

### Useful Commands

```bash
# View resource usage
docker stats

# Check disk space
df -h

# View recent logs
docker compose -f docker-compose.prod.yml logs --tail=100

# Update application
cd /home/zipparts/app
git pull
docker compose -f docker-compose.prod.yml build
docker compose -f docker-compose.prod.yml up -d
```

---

**Your application is now ready for production! 🚀**
