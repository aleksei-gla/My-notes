# ZipParts - Step-by-Step Production Deployment

Complete walkthrough with exact commands for deploying ZipParts to production.

---

## Phase 1: Server Provisioning (30 minutes)

### Step 1.1: Choose Cloud Provider

**Option A: DigitalOcean (Recommended for Start)**

1. Go to digitalocean.com
2. Create account
3. Create Droplet:
   - **Image**: Ubuntu 22.04 LTS
   - **Plan**: Regular Intel - 8GB RAM / 4 vCPU ($48/month)
   - **Datacenter**: Choose closest to your users
   - **Authentication**: SSH keys (recommended)
   - **Monitoring**: Enable
   - **Backups**: Enable (optional, +20% cost)

**Option B: AWS EC2**

1. Go to aws.amazon.com
2. Launch EC2 instance:
   - **AMI**: Ubuntu Server 22.04 LTS
   - **Instance Type**: t3.large (2 vCPU, 8GB RAM)
   - **Storage**: 50GB gp3 SSD
   - **Security Group**: Allow SSH (22), HTTP (80), HTTPS (443)
   - **Key Pair**: Create/download .pem file

### Step 1.2: Connect to Server

```bash
# DigitalOcean
ssh root@your-server-ip

# AWS EC2
ssh -i ~/.ssh/your-key.pem ubuntu@your-server-ip

# First login - update password
passwd
```

### Step 1.3: Run Automated Setup Script

```bash
# Download and run setup script
curl -o setup.sh https://raw.githubusercontent.com/your-repo/zipparts/main/docker/scripts/setup-production-server.sh
chmod +x setup.sh
./setup.sh

# Or copy from your local machine
scp docker/scripts/setup-production-server.sh root@your-server:/root/
ssh root@your-server
chmod +x setup-production-server.sh
./setup-production-server.sh
```

**What the script does:**
- Updates system packages
- Installs Docker and Docker Compose
- Installs Nginx
- Configures firewall
- Sets up Fail2Ban
- Configures automatic updates
- Creates application directories

---

## Phase 2: Domain & DNS Setup (15 minutes)

### Step 2.1: Register Domain

1. Choose domain registrar (Namecheap, GoDaddy, etc.)
2. Register domain: `yourdomain.com`
3. Note your nameservers

### Step 2.2: Configure DNS Records

**If using Cloudflare (Recommended):**

1. Add domain to Cloudflare
2. Update nameservers at registrar
3. Add DNS records:
   ```
   Type: A
   Name: @
   Content: your-server-ip
   Proxy: Yes (orange cloud)
   
   Type: A
   Name: www
   Content: your-server-ip
   Proxy: Yes
   
   Type: A
   Name: api
   Content: your-server-ip
   Proxy: Yes
   ```

**If NOT using Cloudflare:**

Add DNS records at your registrar:
```
A     @        your-server-ip
A     www      your-server-ip
A     api      your-server-ip
```

### Step 2.3: Verify DNS Propagation

```bash
# Check DNS propagation
dig yourdomain.com
dig www.yourdomain.com
dig api.yourdomain.com

# Or use online tool
# https://www.whatsmydns.net/
```

**Wait 5-30 minutes for DNS to propagate**

---

## Phase 3: SSL Certificate Setup (10 minutes)

### Option A: Let's Encrypt (Free)

```bash
# Install Certbot (if not already installed)
sudo apt install -y certbot python3-certbot-nginx

# Stop Nginx temporarily
sudo systemctl stop nginx

# Generate certificates
sudo certbot certonly --standalone \
    -d yourdomain.com \
    -d www.yourdomain.com \
    -d api.yourdomain.com \
    --email your-email@example.com \
    --agree-tos \
    --non-interactive

# Verify certificates
sudo ls -la /etc/letsencrypt/live/yourdomain.com/

# Setup auto-renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer

# Test renewal
sudo certbot renew --dry-run
```

### Option B: Cloudflare SSL (Easiest)

1. SSL/TLS encryption mode: **Full (strict)**
2. Always Use HTTPS: **On**
3. Automatic HTTPS Rewrites: **On**
4. SSL certificates are handled automatically by Cloudflare

---

## Phase 4: Application Deployment (45 minutes)

### Step 4.1: Prepare Server

```bash
# Create application user (if not done)
sudo adduser --disabled-password --gecos "" zipparts
sudo usermod -aG sudo zipparts
sudo usermod -aG docker zipparts

# Switch to application user
sudo su - zipparts
```

### Step 4.2: Clone Repository

```bash
# Create application directory
mkdir -p /home/zipparts/app
cd /home/zipparts/app

# Clone repository
git clone https://github.com/your-username/zipparts.git .

# Or upload via SCP (from your local machine)
# scp -r ./ZipParts zipparts@your-server:/home/zipparts/app
```

### Step 4.3: Configure Environment

```bash
cd /home/zipparts/app

# Copy environment template
cp .env.example .env.production

# Edit environment file
nano .env.production
```

**Fill in all values:**

```bash
# Generate secrets
JWT_SECRET=$(openssl rand -base64 32)
JWT_REFRESH_SECRET=$(openssl rand -base64 32)
POSTGRES_PASSWORD=$(openssl rand -base64 24)

# Add to .env.production
echo "JWT_SECRET=$JWT_SECRET" >> .env.production
echo "JWT_REFRESH_SECRET=$JWT_REFRESH_SECRET" >> .env.production
echo "POSTGRES_PASSWORD=$POSTGRES_PASSWORD" >> .env.production

# Update domain URLs
sed -i 's/localhost/yourdomain.com/g' .env.production
sed -i 's/http:/https:/g' .env.production

# Secure file
chmod 600 .env.production
```

### Step 4.4: Configure Nginx

```bash
# Copy production Nginx config
sudo cp docker/nginx/nginx.production.conf /etc/nginx/sites-available/zipparts

# Edit configuration
sudo nano /etc/nginx/sites-available/zipparts

# Replace 'yourdomain.com' with your actual domain
sudo sed -i 's/yourdomain.com/yourdomain.com/g' /etc/nginx/sites-available/zipparts

# Enable site
sudo ln -s /etc/nginx/sites-available/zipparts /etc/nginx/sites-enabled/

# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Test configuration
sudo nginx -t

# If test passes, reload Nginx
sudo systemctl reload nginx
```

### Step 4.5: Build and Deploy

```bash
cd /home/zipparts/app

# Load environment variables
export $(cat .env.production | grep -v '^#' | xargs)

# Build Docker images
docker compose -f docker/docker-compose.prod.yml build --no-cache

# Start services
docker compose -f docker/docker-compose.prod.yml up -d

# Check status
docker compose -f docker/docker-compose.prod.yml ps

# View logs
docker compose -f docker/docker-compose.prod.yml logs -f
```

### Step 4.6: Run Database Migrations

```bash
# Wait for services to be ready
sleep 20

# Run migrations
docker compose -f docker/docker-compose.prod.yml exec -T backend npx prisma migrate deploy

# Generate Prisma Client
docker compose -f docker/docker-compose.prod.yml exec -T backend npx prisma generate

# Verify database
docker compose -f docker/docker-compose.prod.yml exec backend npx prisma db pull
```

### Step 4.7: Verify Deployment

```bash
# Check backend health
curl https://api.yourdomain.com/health

# Check frontend
curl https://yourdomain.com/health

# Test in browser
# Open: https://yourdomain.com
```

---

## Phase 5: Security Hardening (30 minutes)

### Step 5.1: SSH Hardening

```bash
# Edit SSH configuration
sudo nano /etc/ssh/sshd_config
```

**Update these settings:**
```bash
PermitRootLogin no
PasswordAuthentication no
PubkeyAuthentication yes
Port 2222  # Change from default 22
MaxAuthTries 3
```

```bash
# Restart SSH
sudo systemctl restart sshd

# Test SSH connection before closing
# Open new terminal and test:
ssh -p 2222 zipparts@your-server-ip
```

### Step 5.2: Update Firewall

```bash
# Update firewall for new SSH port
sudo ufw delete allow 22/tcp
sudo ufw allow 2222/tcp
sudo ufw status
```

### Step 5.3: Install Security Tools

```bash
# Install security tools
sudo apt install -y rkhunter chkrootkit

# Update databases
sudo rkhunter --update
sudo freshclam

# Run scans
sudo rkhunter --check
sudo chkrootkit
```

### Step 5.4: Configure Log Monitoring

```bash
# Install logwatch
sudo apt install -y logwatch

# Configure
sudo nano /etc/logwatch/conf/logwatch.conf
```

```bash
MailTo = your-email@example.com
MailFrom = logwatch@yourdomain.com
Range = yesterday
Detail = Med
Service = All
Format = html
```

---

## Phase 6: Backup Setup (15 minutes)

### Step 6.1: Create Backup Script

```bash
cd /home/zipparts/app

# Create backup directory
mkdir -p /home/zipparts/backups

# Copy backup script
cp docker/scripts/backup-db.sh /home/zipparts/backups/
chmod +x /home/zipparts/backups/backup-db.sh

# Test backup
/home/zipparts/backups/backup-db.sh
```

### Step 6.2: Schedule Backups

```bash
# Edit crontab
crontab -e

# Add daily backup at 2 AM
0 2 * * * /home/zipparts/backups/backup-db.sh >> /var/log/zipparts/backup.log 2>&1

# Verify
crontab -l
```

### Step 6.3: Setup S3 Backup (Optional)

```bash
# Install AWS CLI
sudo apt install -y awscli

# Configure AWS credentials
aws configure
# Enter: AWS Access Key ID
# Enter: AWS Secret Access Key
# Enter: Default region (e.g., us-east-1)
# Enter: Default output format (json)

# Update backup script to upload to S3
nano /home/zipparts/backups/backup-db.sh
# Uncomment S3 upload section
```

---

## Phase 7: Monitoring Setup (20 minutes)

### Step 7.1: Setup Health Checks

```bash
# Create health check script
nano /home/zipparts/app/health-check.sh
```

```bash
#!/bin/bash
BACKEND_URL="https://api.yourdomain.com/health"
FRONTEND_URL="https://yourdomain.com/health"

BACKEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" $BACKEND_URL)
FRONTEND_STATUS=$(curl -s -o /dev/null -w "%{http_code}" $FRONTEND_URL)

if [ $BACKEND_STATUS -eq 200 ] && [ $FRONTEND_STATUS -eq 200 ]; then
    echo "OK - All services healthy"
    exit 0
else
    echo "CRITICAL - Backend: $BACKEND_STATUS, Frontend: $FRONTEND_STATUS"
    exit 1
fi
```

```bash
chmod +x /home/zipparts/app/health-check.sh

# Test
/home/zipparts/app/health-check.sh
```

### Step 7.2: Setup Uptime Monitoring

**Using UptimeRobot (Free):**

1. Sign up at uptimerobot.com
2. Add monitors:
   - **Monitor Type**: HTTPS
   - **Friendly Name**: ZipParts Frontend
   - **URL**: https://yourdomain.com
   - **Monitoring Interval**: 5 minutes
   
   - **Monitor Type**: HTTPS
   - **Friendly Name**: ZipParts API
   - **URL**: https://api.yourdomain.com/health
   - **Monitoring Interval**: 5 minutes

3. Add alert contacts (email, SMS)

### Step 7.3: Setup Error Tracking

**Using Sentry:**

1. Sign up at sentry.io
2. Create project (Node.js)
3. Get DSN
4. Add to `.env.production`:
   ```bash
   SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
   ```
5. Install Sentry SDK in backend (already configured)

---

## Phase 8: Performance Optimization (30 minutes)

### Step 8.1: Database Optimization

```bash
# Connect to database
docker compose -f docker/docker-compose.prod.yml exec postgres \
    psql -U zipparts_prod zipparts_prod

# Run ANALYZE
ANALYZE;

# Check table sizes
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;

# Exit
\q
```

### Step 8.2: Enable Database Indexes

```bash
# Run Prisma migrations (creates indexes)
docker compose -f docker/docker-compose.prod.yml exec backend \
    npx prisma migrate deploy
```

### Step 8.3: Configure Redis Caching

```bash
# Check Redis configuration
docker compose -f docker/docker-compose.prod.yml exec redis \
    redis-cli CONFIG GET maxmemory

# Set memory limit (if needed)
docker compose -f docker/docker-compose.prod.yml exec redis \
    redis-cli CONFIG SET maxmemory 2gb
```

### Step 8.4: CDN Setup (Cloudflare)

1. Enable Cloudflare CDN
2. Enable Auto Minify:
   - JavaScript
   - CSS
   - HTML
3. Enable Rocket Loader
4. Enable Brotli compression
5. Cache static assets

---

## Phase 9: Final Verification (15 minutes)

### Step 9.1: Security Scan

```bash
# SSL Test
# Visit: https://www.ssllabs.com/ssltest/analyze.html?d=yourdomain.com
# Should get A or A+ rating

# Security Headers Test
# Visit: https://securityheaders.com/?q=https://yourdomain.com
# Should get A rating
```

### Step 9.2: Performance Test

```bash
# Test page load speed
# Visit: https://pagespeed.web.dev/
# Enter: https://yourdomain.com
# Target: 90+ score

# Test API response time
curl -w "@-" -o /dev/null -s https://api.yourdomain.com/api/v1/health <<'EOF'
     time_namelookup:  %{time_namelookup}\n
        time_connect:  %{time_connect}\n
     time_appconnect:  %{time_appconnect}\n
    time_pretransfer:  %{time_pretransfer}\n
       time_redirect:  %{time_redirect}\n
  time_starttransfer:  %{time_starttransfer}\n
                     ----------\n
          time_total:  %{time_total}\n
EOF
```

### Step 9.3: Functional Testing

```bash
# Test user registration
curl -X POST https://api.yourdomain.com/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#",
    "accountType": "INDIVIDUAL"
  }'

# Test login
curl -X POST https://api.yourdomain.com/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test123!@#"
  }'

# Test parts request creation (requires auth token)
# Get token from login response, then:
curl -X POST https://api.yourdomain.com/api/v1/parts/requests \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "title": "Test Request",
    "requestTarget": "ALL",
    "urgency": "medium",
    "requestedParts": [{
      "partName": "Test Part",
      "condition": "any",
      "quantity": 1
    }]
  }'
```

---

## Phase 10: Maintenance Setup (15 minutes)

### Step 10.1: Setup Log Rotation

```bash
# Already configured in setup script
# Verify:
cat /etc/logrotate.d/zipparts
```

### Step 10.2: Setup Monitoring Alerts

```bash
# Create monitoring script
nano /home/zipparts/app/monitor.sh
```

```bash
#!/bin/bash
# Check disk space
DISK_USAGE=$(df -h / | awk 'NR==2 {print $5}' | sed 's/%//')
if [ $DISK_USAGE -gt 80 ]; then
    echo "WARNING: Disk usage at ${DISK_USAGE}%"
    # Send alert email
fi

# Check memory
MEM_USAGE=$(free | awk 'NR==2{printf "%.0f", $3*100/$2}')
if [ $MEM_USAGE -gt 90 ]; then
    echo "WARNING: Memory usage at ${MEM_USAGE}%"
fi

# Check Docker services
docker compose -f docker/docker-compose.prod.yml ps | grep -q "Up" || echo "ERROR: Some services are down"
```

```bash
chmod +x /home/zipparts/app/monitor.sh

# Add to crontab (every 5 minutes)
crontab -e
# Add: */5 * * * * /home/zipparts/app/monitor.sh
```

### Step 10.3: Document Deployment

```bash
# Create deployment log
nano /home/zipparts/app/DEPLOYMENT_LOG.md
```

Document:
- Deployment date
- Server IP
- Domain names
- SSL certificate expiration
- Database credentials location
- Backup schedule
- Monitoring setup

---

## 📋 Complete Checklist

### Pre-Deployment
- [ ] Server provisioned
- [ ] Domain registered
- [ ] DNS configured
- [ ] SSL certificates obtained
- [ ] Environment variables configured
- [ ] OAuth apps created
- [ ] Email service configured
- [ ] Payment gateway configured

### Deployment
- [ ] Code deployed
- [ ] Docker images built
- [ ] Services started
- [ ] Migrations run
- [ ] Nginx configured
- [ ] SSL working
- [ ] Health checks passing

### Post-Deployment
- [ ] Security hardened
- [ ] Backups configured
- [ ] Monitoring setup
- [ ] Performance optimized
- [ ] Documentation updated
- [ ] Team trained

---

## 🎯 Expected Timeline

- **Server Setup**: 30 minutes
- **Domain & DNS**: 15 minutes
- **SSL Setup**: 10 minutes
- **Application Deployment**: 45 minutes
- **Security Hardening**: 30 minutes
- **Backup Setup**: 15 minutes
- **Monitoring Setup**: 20 minutes
- **Performance Optimization**: 30 minutes
- **Verification**: 15 minutes
- **Maintenance Setup**: 15 minutes

**Total Time: ~3.5 hours**

---

## 🚨 Common Issues & Solutions

### Issue: DNS Not Propagating

**Solution:**
```bash
# Wait up to 48 hours
# Check propagation: https://www.whatsmydns.net/
# Use Cloudflare for faster propagation
```

### Issue: SSL Certificate Generation Fails

**Solution:**
```bash
# Ensure DNS is propagated
# Ensure ports 80 and 443 are open
# Check firewall: sudo ufw status
# Try again: sudo certbot certonly --standalone -d yourdomain.com
```

### Issue: Services Won't Start

**Solution:**
```bash
# Check logs
docker compose -f docker/docker-compose.prod.yml logs

# Check disk space
df -h

# Check memory
free -h

# Restart Docker
sudo systemctl restart docker
```

### Issue: Database Connection Failed

**Solution:**
```bash
# Check PostgreSQL is running
docker compose -f docker/docker-compose.prod.yml ps postgres

# Check connection string in .env.production
# Verify DATABASE_URL format
# Test connection manually
```

---

## 📞 Support Resources

- **Server Provider Support**: Check provider documentation
- **Docker Documentation**: https://docs.docker.com/
- **Nginx Documentation**: https://nginx.org/en/docs/
- **Let's Encrypt**: https://letsencrypt.org/docs/
- **Prisma Documentation**: https://www.prisma.io/docs/

---

**Follow this guide step-by-step for a complete production deployment! 🚀**
