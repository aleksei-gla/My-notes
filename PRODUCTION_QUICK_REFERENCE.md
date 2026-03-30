# ZipParts - Production Quick Reference

Quick reference guide for common production tasks.

## 🚀 Initial Server Setup

```bash
# Run automated setup script
./docker/scripts/setup-production-server.sh

# Or manually:
sudo apt update && sudo apt upgrade -y
curl -fsSL https://get.docker.com -o get-docker.sh && sudo sh get-docker.sh
sudo apt install -y docker-compose nginx certbot fail2ban ufw
```

## 📝 Environment Setup

```bash
# Create production environment
cp .env.example .env.production
nano .env.production

# Generate secrets
openssl rand -base64 32  # JWT_SECRET
openssl rand -base64 32  # JWT_REFRESH_SECRET
openssl rand -base64 24  # POSTGRES_PASSWORD

# Secure file
chmod 600 .env.production
```

## 🔒 SSL Setup

```bash
# Generate Let's Encrypt certificates
sudo certbot certonly --standalone \
    -d yourdomain.com \
    -d www.yourdomain.com \
    -d api.yourdomain.com

# Auto-renewal
sudo systemctl enable certbot.timer
sudo certbot renew --dry-run
```

## 🐳 Deploy Application

```bash
# Build and start
docker compose -f docker/docker-compose.prod.yml build
docker compose -f docker/docker-compose.prod.yml up -d

# Run migrations
docker compose -f docker/docker-compose.prod.yml exec backend npx prisma migrate deploy

# Or use deployment script
./docker/scripts/deploy-production.sh
```

## 📊 Monitoring Commands

```bash
# Service status
docker compose -f docker/docker-compose.prod.yml ps

# View logs
docker compose -f docker/docker-compose.prod.yml logs -f

# Resource usage
docker stats

# Disk space
df -h

# Memory
free -h
```

## 💾 Backup & Restore

```bash
# Backup database
./docker/scripts/backup-db.sh

# Restore database
./docker/scripts/restore-db.sh /path/to/backup.sql.gz

# Schedule daily backups
crontab -e
# Add: 0 2 * * * /home/zipparts/app/docker/scripts/backup-db.sh
```

## 🔄 Update Application

```bash
# Pull latest code
git pull origin main

# Rebuild and restart
docker compose -f docker/docker-compose.prod.yml build
docker compose -f docker/docker-compose.prod.yml up -d

# Run migrations
docker compose -f docker/docker-compose.prod.yml exec backend npx prisma migrate deploy
```

## 🐛 Troubleshooting

```bash
# Check service health
curl https://api.yourdomain.com/health
curl https://yourdomain.com/health

# View specific service logs
docker compose -f docker/docker-compose.prod.yml logs backend
docker compose -f docker/docker-compose.prod.yml logs frontend

# Restart service
docker compose -f docker/docker-compose.prod.yml restart backend

# Check database connection
docker compose -f docker/docker-compose.prod.yml exec postgres psql -U zipparts_prod -c "SELECT 1;"
```

## 🔐 Security Checks

```bash
# Check firewall
sudo ufw status

# Check Fail2Ban
sudo fail2ban-client status

# Check SSL certificate
openssl s_client -connect yourdomain.com:443 -servername yourdomain.com

# Security audit
sudo apt audit
sudo rkhunter --check
```

## 📈 Performance Checks

```bash
# Database performance
docker compose -f docker/docker-compose.prod.yml exec postgres \
    psql -U zipparts_prod -c "SELECT * FROM pg_stat_statements ORDER BY total_time DESC LIMIT 10;"

# Redis performance
docker compose -f docker/docker-compose.prod.yml exec redis redis-cli INFO stats

# Nginx access times
sudo tail -1000 /var/log/nginx/access.log | awk '{print $NF}' | sort -n
```

## 🚨 Emergency Procedures

```bash
# Rollback to previous version
git checkout <previous-commit>
docker compose -f docker/docker-compose.prod.yml build
docker compose -f docker/docker-compose.prod.yml up -d

# Restore from backup
./docker/scripts/restore-db.sh /path/to/backup.sql.gz

# Emergency restart
docker compose -f docker/docker-compose.prod.yml restart
```

---

**For detailed information, see `PRODUCTION_GUIDE_DETAILED.md`**
