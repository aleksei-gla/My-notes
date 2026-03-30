# ZipParts - Production Deployment Checklist

## ✅ Pre-Deployment Checklist

### Server Setup
- [ ] Server provisioned (2+ CPU cores, 4GB+ RAM, 50GB+ storage)
- [ ] Ubuntu 22.04 LTS or similar installed
- [ ] SSH access configured
- [ ] Firewall (UFW) configured
- [ ] Fail2ban installed and configured
- [ ] Automatic security updates enabled

### Software Installation
- [ ] Docker installed (20.10+)
- [ ] Docker Compose installed (2.0+)
- [ ] Git installed
- [ ] Nginx installed (if not using Docker Nginx)

### Domain & DNS
- [ ] Domain name registered
- [ ] DNS A records configured:
  - [ ] `yourdomain.com` → Server IP
  - [ ] `www.yourdomain.com` → Server IP
  - [ ] `api.yourdomain.com` → Server IP
- [ ] DNS propagation verified

### SSL/HTTPS
- [ ] Let's Encrypt certificates obtained OR
- [ ] Cloudflare SSL configured
- [ ] SSL certificates installed
- [ ] Auto-renewal configured
- [ ] HTTPS redirect working

### Environment Configuration
- [ ] `.env.production` file created
- [ ] All environment variables set:
  - [ ] Database credentials
  - [ ] JWT secrets (strong, randomly generated)
  - [ ] OAuth credentials (production)
  - [ ] Email SMTP credentials
  - [ ] Stripe keys (production)
  - [ ] CORS origin
  - [ ] API URLs
- [ ] File permissions set (600)
- [ ] Secrets NOT committed to Git

### Database
- [ ] Database configured (Docker or managed service)
- [ ] Strong database password set
- [ ] Database backups configured
- [ ] Connection string tested

### OAuth Providers
- [ ] Google OAuth app created (production)
- [ ] Facebook OAuth app created (production)
- [ ] Redirect URIs configured:
  - [ ] `https://yourdomain.com/auth/callback`
  - [ ] `https://api.yourdomain.com/auth/callback`
- [ ] Client IDs and secrets added to `.env.production`

### Email Service
- [ ] SMTP service configured (SendGrid, AWS SES, etc.)
- [ ] API keys/credentials obtained
- [ ] Email templates tested
- [ ] From address verified

### Payment Gateway
- [ ] Stripe account created
- [ ] Production API keys obtained
- [ ] Webhook endpoint configured
- [ ] Test payments verified

---

## 🚀 Deployment Checklist

### Code Deployment
- [ ] Repository cloned/updated on server
- [ ] Production branch checked out
- [ ] All dependencies installed
- [ ] Build process completed successfully

### Docker Deployment
- [ ] Docker images built
- [ ] `docker-compose.prod.yml` configured
- [ ] Services started successfully
- [ ] Health checks passing
- [ ] Logs reviewed (no errors)

### Database
- [ ] Migrations run successfully
- [ ] Prisma Client generated
- [ ] Database schema verified
- [ ] Seed data loaded (if needed)

### Nginx Configuration
- [ ] Nginx config file created
- [ ] SSL certificates configured
- [ ] Proxy settings correct
- [ ] Security headers added
- [ ] Rate limiting configured
- [ ] Site enabled and tested
- [ ] Nginx reloaded

### Application Verification
- [ ] Frontend accessible at https://yourdomain.com
- [ ] Backend API accessible at https://api.yourdomain.com
- [ ] Health endpoints responding
- [ ] Authentication working
- [ ] Database connections working
- [ ] Redis connections working

---

## 🔒 Security Checklist

### Server Security
- [ ] Firewall rules configured
- [ ] SSH key authentication only
- [ ] Root login disabled
- [ ] Fail2ban active
- [ ] Automatic updates enabled
- [ ] Unnecessary ports closed

### Application Security
- [ ] Environment variables secured
- [ ] JWT secrets strong and unique
- [ ] Database passwords strong
- [ ] CORS properly configured
- [ ] Rate limiting enabled
- [ ] Input validation active
- [ ] SQL injection prevention (Prisma)
- [ ] XSS protection enabled

### SSL/TLS
- [ ] Valid SSL certificates
- [ ] TLS 1.2+ only
- [ ] Strong cipher suites
- [ ] HSTS header enabled
- [ ] Certificate auto-renewal working

### Docker Security
- [ ] Containers running as non-root
- [ ] Resource limits set
- [ ] Network isolation configured
- [ ] Secrets not in images
- [ ] Base images up to date

---

## 📊 Monitoring & Logging

### Logging Setup
- [ ] Application logs configured
- [ ] Log rotation configured
- [ ] Log retention policy set
- [ ] Error tracking (Sentry) configured

### Monitoring Setup
- [ ] Health check endpoints working
- [ ] Uptime monitoring configured
- [ ] Performance monitoring (optional)
- [ ] Alert notifications configured

### Backup Setup
- [ ] Database backup script created
- [ ] Backup schedule configured (daily)
- [ ] Backup retention policy set
- [ ] Backup restoration tested
- [ ] Off-site backup configured (optional)

---

## 🧪 Testing Checklist

### Functional Testing
- [ ] User registration works
- [ ] User login works
- [ ] OAuth login works
- [ ] Parts request creation works
- [ ] Supplier responses work
- [ ] Chat functionality works
- [ ] Notifications work
- [ ] Billing/subscriptions work

### Performance Testing
- [ ] Page load times acceptable (<3s)
- [ ] API response times acceptable (<500ms)
- [ ] Database queries optimized
- [ ] Caching working
- [ ] CDN configured (if used)

### Security Testing
- [ ] SQL injection tests passed
- [ ] XSS tests passed
- [ ] CSRF protection working
- [ ] Authentication bypass tests passed
- [ ] Rate limiting working

---

## 📋 Post-Deployment Checklist

### Immediate (Day 1)
- [ ] Monitor logs for errors
- [ ] Check application performance
- [ ] Verify all features working
- [ ] Test backup restoration
- [ ] Monitor server resources

### First Week
- [ ] Review error logs daily
- [ ] Monitor user activity
- [ ] Check database performance
- [ ] Review security logs
- [ ] Optimize slow queries

### Ongoing
- [ ] Weekly log review
- [ ] Monthly dependency updates
- [ ] Quarterly security audit
- [ ] Regular backup verification
- [ ] Performance optimization

---

## 🚨 Rollback Plan

### If Deployment Fails

1. **Stop new services:**
   ```bash
   docker compose -f docker/docker-compose.prod.yml down
   ```

2. **Restore previous version:**
   ```bash
   git checkout <previous-commit>
   docker compose -f docker/docker-compose.prod.yml up -d
   ```

3. **Restore database (if needed):**
   ```bash
   ./restore-db.sh <backup-file>
   ```

---

## 📞 Support Contacts

- **Server Provider**: [Contact Info]
- **Domain Registrar**: [Contact Info]
- **SSL Provider**: [Contact Info]
- **Email Service**: [Contact Info]
- **Payment Gateway**: [Contact Info]

---

## 📝 Deployment Log

| Date | Version | Deployed By | Notes |
|------|---------|-------------|-------|
|      |         |             |       |

---

**Keep this checklist updated and review before each deployment!**
