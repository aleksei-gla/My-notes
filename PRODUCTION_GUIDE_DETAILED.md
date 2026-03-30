# ZipParts - Comprehensive Production Deployment Guide

Complete, detailed guide for deploying ZipParts to production with enterprise-grade practices.

---

## 📋 Table of Contents

1. [Server Selection & Provisioning](#1-server-selection--provisioning)
2. [Initial Server Setup](#2-initial-server-setup)
3. [Security Hardening](#3-security-hardening)
4. [Docker Installation & Configuration](#4-docker-installation--configuration)
5. [Database Setup](#5-database-setup)
6. [SSL/TLS Configuration](#6-ssltls-configuration)
7. [Nginx Reverse Proxy Setup](#7-nginx-reverse-proxy-setup)
8. [Application Deployment](#8-application-deployment)
9. [Environment Configuration](#9-environment-configuration)
10. [Monitoring & Logging](#10-monitoring--logging)
11. [Backup & Disaster Recovery](#11-backup--disaster-recovery)
12. [Performance Optimization](#12-performance-optimization)
13. [Scaling Strategies](#13-scaling-strategies)
14. [CI/CD Pipeline](#14-cicd-pipeline)
15. [Maintenance Procedures](#15-maintenance-procedures)
16. [Troubleshooting Guide](#16-troubleshooting-guide)

---

## 1. Server Selection & Provisioning

### Cloud Provider Comparison

#### AWS EC2
**Pros:**
- Extensive service ecosystem
- Excellent documentation
- Integrated services (RDS, S3, CloudFront)
- Global infrastructure

**Cons:**
- Complex pricing
- Steeper learning curve

**Recommended Instance:**
- **t3.medium** (2 vCPU, 4GB RAM) - $30/month
- **t3.large** (2 vCPU, 8GB RAM) - $60/month (recommended)

**Setup:**
```bash
# Launch EC2 instance
# - OS: Ubuntu Server 22.04 LTS
# - Instance Type: t3.large
# - Storage: 50GB gp3 SSD
# - Security Group: Allow SSH (22), HTTP (80), HTTPS (443)
# - Key Pair: Create/download .pem file
```

#### DigitalOcean
**Pros:**
- Simple pricing
- Easy to use
- Good documentation
- Predictable costs

**Cons:**
- Smaller ecosystem
- Fewer regions

**Recommended Droplet:**
- **4GB RAM / 2 vCPU** - $24/month
- **8GB RAM / 4 vCPU** - $48/month (recommended)

**Setup:**
```bash
# Create Droplet
# - Image: Ubuntu 22.04 LTS
# - Plan: Regular Intel (8GB RAM)
# - Datacenter: Choose closest to users
# - Authentication: SSH keys
# - Monitoring: Enable
```

#### Google Cloud Platform
**Pros:**
- Excellent performance
- Competitive pricing
- Good free tier
- Kubernetes integration

**Cons:**
- Complex billing
- Less intuitive interface

**Recommended Instance:**
- **e2-standard-2** (2 vCPU, 8GB RAM) - ~$50/month

#### Linode
**Pros:**
- Simple pricing
- Good performance
- Transparent costs

**Cons:**
- Smaller ecosystem
- Less documentation

**Recommended Instance:**
- **Linode 8GB** (4 vCPU, 8GB RAM) - $48/month

### Server Specifications

**Minimum Requirements:**
```
CPU: 2 cores
RAM: 4GB
Storage: 50GB SSD
Network: 1Gbps
OS: Ubuntu 22.04 LTS
```

**Recommended for Production:**
```
CPU: 4 cores
RAM: 8GB
Storage: 100GB SSD
Network: 1Gbps+
OS: Ubuntu 22.04 LTS
```

**High Traffic (>1000 concurrent users):**
```
CPU: 8+ cores
RAM: 16GB+
Storage: 200GB+ SSD
Network: 10Gbps
Load Balancer: Required
Multiple servers: Required
```

---

## 2. Initial Server Setup

### Step 1: Connect to Server

```bash
# Using SSH key
ssh -i ~/.ssh/your-key.pem ubuntu@your-server-ip

# Or using password
ssh ubuntu@your-server-ip
```

### Step 2: Update System

```bash
# Update package lists
sudo apt update

# Upgrade all packages
sudo apt upgrade -y

# Install essential tools
sudo apt install -y \
    curl \
    wget \
    git \
    vim \
    htop \
    net-tools \
    software-properties-common \
    apt-transport-https \
    ca-certificates \
    gnupg \
    lsb-release \
    unzip \
    zip \
    build-essential

# Clean up
sudo apt autoremove -y
sudo apt autoclean
```

### Step 3: Create Application User

```bash
# Create dedicated user
sudo adduser --disabled-password --gecos "" zipparts

# Add to sudo group
sudo usermod -aG sudo zipparts

# Add to docker group (after Docker installation)
sudo usermod -aG docker zipparts

# Switch to application user
sudo su - zipparts
```

### Step 4: Setup SSH Key Authentication

```bash
# On your local machine, generate key if needed
ssh-keygen -t ed25519 -C "your-email@example.com"

# Copy public key to server
ssh-copy-id -i ~/.ssh/id_ed25519.pub zipparts@your-server-ip

# On server, secure SSH
sudo nano /etc/ssh/sshd_config
```

**SSH Configuration (`/etc/ssh/sshd_config`):**
```bash
# Disable password authentication
PasswordAuthentication no
PubkeyAuthentication yes

# Disable root login
PermitRootLogin no

# Change default port (optional, for security)
Port 2222

# Limit login attempts
MaxAuthTries 3

# Disable empty passwords
PermitEmptyPasswords no

# Restart SSH service
sudo systemctl restart sshd
```

### Step 5: Configure Firewall

```bash
# Install UFW
sudo apt install -y ufw

# Set default policies
sudo ufw default deny incoming
sudo ufw default allow outgoing

# Allow SSH (use your custom port if changed)
sudo ufw allow 22/tcp
# Or: sudo ufw allow 2222/tcp

# Allow HTTP and HTTPS
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp

# Allow application ports (only if not using Nginx reverse proxy)
sudo ufw allow 3000/tcp comment 'Frontend'
sudo ufw allow 4000/tcp comment 'Backend'

# Enable firewall
sudo ufw enable

# Check status
sudo ufw status verbose

# View firewall logs
sudo tail -f /var/log/ufw.log
```

### Step 6: Install Fail2Ban

```bash
# Install Fail2Ban
sudo apt install -y fail2ban

# Create local configuration
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local

# Edit configuration
sudo nano /etc/fail2ban/jail.local
```

**Fail2Ban Configuration:**
```ini
[DEFAULT]
bantime = 3600
findtime = 600
maxretry = 5
destemail = your-email@example.com
sendername = Fail2Ban
action = %(action_)s

[sshd]
enabled = true
port = 22
logpath = %(sshd_log)s
maxretry = 3
bantime = 7200

[nginx-http-auth]
enabled = true
port = http,https
logpath = /var/log/nginx/error.log

[nginx-limit-req]
enabled = true
port = http,https
logpath = /var/log/nginx/error.log
maxretry = 10

[nginx-botsearch]
enabled = true
port = http,https
logpath = /var/log/nginx/access.log
maxretry = 2
```

```bash
# Start and enable Fail2Ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# Check status
sudo fail2ban-client status
sudo fail2ban-client status sshd
```

### Step 7: Setup Automatic Security Updates

```bash
# Install unattended-upgrades
sudo apt install -y unattended-upgrades

# Configure
sudo dpkg-reconfigure -plow unattended-upgrades

# Edit configuration
sudo nano /etc/apt/apt.conf.d/50unattended-upgrades
```

**Unattended Upgrades Configuration:**
```bash
Unattended-Upgrade::Allowed-Origins {
    "${distro_id}:${distro_codename}-security";
    "${distro_id}ESMApps:${distro_codename}-apps-security";
    "${distro_id}ESM:${distro_codename}-infra-security";
};

Unattended-Upgrade::AutoFixInterruptedDpkg "true";
Unattended-Upgrade::MinimalSteps "true";
Unattended-Upgrade::Remove-Unused-Kernel-Packages "true";
Unattended-Upgrade::Remove-Unused-Dependencies "true";
Unattended-Upgrade::Automatic-Reboot "false";
Unattended-Upgrade::Automatic-Reboot-Time "02:00";
```

```bash
# Enable automatic updates
sudo nano /etc/apt/apt.conf.d/20auto-upgrades
```

```bash
APT::Periodic::Update-Package-Lists "1";
APT::Periodic::Unattended-Upgrade "1";
APT::Periodic::Download-Upgradeable-Packages "1";
APT::Periodic::AutocleanInterval "7";
```

---

## 3. Security Hardening

### Step 1: Kernel Hardening

```bash
# Install kernel hardening tools
sudo apt install -y linux-hardened

# Configure sysctl for security
sudo nano /etc/sysctl.d/99-security.conf
```

**Kernel Security Settings:**
```bash
# IP Spoofing protection
net.ipv4.conf.all.rp_filter = 1
net.ipv4.conf.default.rp_filter = 1

# Ignore ICMP redirects
net.ipv4.conf.all.accept_redirects = 0
net.ipv4.conf.default.accept_redirects = 0
net.ipv4.conf.all.secure_redirects = 0
net.ipv4.conf.default.secure_redirects = 0
net.ipv6.conf.all.accept_redirects = 0
net.ipv6.conf.default.accept_redirects = 0

# Ignore send redirects
net.ipv4.conf.all.send_redirects = 0
net.ipv4.conf.default.send_redirects = 0

# Log Martians
net.ipv4.conf.all.log_martians = 1
net.ipv4.icmp_ignore_bogus_error_responses = 1

# Protect against SYN flood
net.ipv4.tcp_syncookies = 1
net.ipv4.tcp_synack_retries = 2
net.ipv4.tcp_syn_retries = 5

# IP Forwarding (disable if not needed)
net.ipv4.ip_forward = 0
net.ipv6.conf.all.forwarding = 0

# Source routing
net.ipv4.conf.all.accept_source_route = 0
net.ipv4.conf.default.accept_source_route = 0
net.ipv6.conf.all.accept_source_route = 0

# ICMP ping
net.ipv4.icmp_echo_ignore_broadcasts = 1

# Ignore ICMP ping requests
# net.ipv4.icmp_echo_ignore_all = 1  # Uncomment to disable ping

# TCP timestamps
net.ipv4.tcp_timestamps = 0
```

```bash
# Apply settings
sudo sysctl -p /etc/sysctl.d/99-security.conf
```

### Step 2: Install Security Tools

```bash
# Install ClamAV antivirus
sudo apt install -y clamav clamav-daemon

# Update virus definitions
sudo freshclam

# Install rkhunter (rootkit hunter)
sudo apt install -y rkhunter

# Update rkhunter database
sudo rkhunter --update

# Run scan
sudo rkhunter --check

# Install chkrootkit
sudo apt install -y chkrootkit

# Run scan
sudo chkrootkit
```

### Step 3: Configure AppArmor

```bash
# Check AppArmor status
sudo aa-status

# Install profiles
sudo apt install -y apparmor-profiles apparmor-utils

# Enable AppArmor
sudo systemctl enable apparmor
sudo systemctl start apparmor
```

### Step 4: Setup Log Monitoring

```bash
# Install logwatch
sudo apt install -y logwatch

# Configure logwatch
sudo nano /etc/logwatch/conf/logwatch.conf
```

```bash
MailTo = your-email@example.com
MailFrom = logwatch@yourdomain.com
Range = yesterday
Detail = Med
Service = All
Format = html
Encode = none
```

```bash
# Setup daily email reports
sudo nano /etc/cron.daily/00logwatch
```

```bash
#!/bin/bash
/usr/sbin/logwatch --output mail --mailto your-email@example.com --detail high
```

```bash
sudo chmod +x /etc/cron.daily/00logwatch
```

---

## 4. Docker Installation & Configuration

### Step 1: Install Docker

```bash
# Remove old versions
sudo apt remove -y docker docker-engine docker.io containerd runc

# Add Docker's official GPG key
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg

# Add Docker repository
echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
  $(lsb_release -cs) stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Update package index
sudo apt update

# Install Docker Engine
sudo apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Verify installation
sudo docker run hello-world
```

### Step 2: Configure Docker

```bash
# Create Docker daemon configuration
sudo nano /etc/docker/daemon.json
```

**Docker Daemon Configuration:**
```json
{
  "log-driver": "json-file",
  "log-opts": {
    "max-size": "10m",
    "max-file": "3"
  },
  "storage-driver": "overlay2",
  "default-address-pools": [
    {
      "base": "172.17.0.0/16",
      "size": 24
    }
  ],
  "live-restore": true,
  "userland-proxy": false,
  "no-new-privileges": true,
  "seccomp-profile": "/etc/docker/seccomp.json"
}
```

```bash
# Restart Docker
sudo systemctl restart docker
sudo systemctl enable docker

# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker

# Verify
docker ps
```

### Step 3: Install Docker Compose

```bash
# Download latest Docker Compose
DOCKER_COMPOSE_VERSION=$(curl -s https://api.github.com/repos/docker/compose/releases/latest | grep 'tag_name' | cut -d\" -f4)
sudo curl -L "https://github.com/docker/compose/releases/download/${DOCKER_COMPOSE_VERSION}/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose

# Make executable
sudo chmod +x /usr/local/bin/docker-compose

# Create symlink
sudo ln -s /usr/local/bin/docker-compose /usr/bin/docker-compose

# Verify
docker compose version
```

### Step 4: Configure Docker Security

```bash
# Create seccomp profile
sudo mkdir -p /etc/docker
sudo curl -o /etc/docker/seccomp.json https://raw.githubusercontent.com/moby/moby/master/profiles/seccomp/default.json

# Limit Docker resources
sudo nano /etc/systemd/system/docker.service.d/override.conf
```

```ini
[Service]
ExecStart=
ExecStart=/usr/bin/dockerd --default-ulimit nofile=65536:65536 --default-ulimit nproc=32768:32768
```

```bash
# Reload systemd
sudo systemctl daemon-reload
sudo systemctl restart docker
```

---

## 5. Database Setup

### Option A: Docker PostgreSQL (Simple)

Already configured in `docker-compose.prod.yml`. Just ensure proper backup strategy.

### Option B: Managed Database (Recommended for Production)

#### AWS RDS Setup

```bash
# Create RDS PostgreSQL instance via AWS Console or CLI
aws rds create-db-instance \
    --db-instance-identifier zipparts-prod \
    --db-instance-class db.t3.medium \
    --engine postgres \
    --engine-version 15.4 \
    --master-username zipparts \
    --master-user-password <STRONG_PASSWORD> \
    --allocated-storage 100 \
    --storage-type gp3 \
    --vpc-security-group-ids sg-xxxxx \
    --db-subnet-group-name default \
    --backup-retention-period 7 \
    --multi-az \
    --storage-encrypted \
    --enable-performance-insights \
    --performance-insights-retention-period 7
```

**Update `.env.production`:**
```bash
DATABASE_URL=postgresql://zipparts:password@zipparts-prod.xxxxx.us-east-1.rds.amazonaws.com:5432/zipparts_prod?sslmode=require
```

#### Google Cloud SQL Setup

```bash
# Create Cloud SQL instance
gcloud sql instances create zipparts-prod \
    --database-version=POSTGRES_15 \
    --tier=db-f1-micro \
    --region=us-central1 \
    --backup-start-time=02:00 \
    --enable-bin-log \
    --storage-type=SSD \
    --storage-size=100GB
```

### Database Optimization

```bash
# Connect to database
docker compose -f docker/docker-compose.prod.yml exec postgres psql -U zipparts_prod zipparts_prod

# Or for managed database
psql "postgresql://user:password@host:5432/database"
```

**PostgreSQL Configuration (`postgresql.conf`):**
```sql
-- Memory settings
shared_buffers = 2GB                    # 25% of RAM
effective_cache_size = 6GB              # 75% of RAM
work_mem = 16MB
maintenance_work_mem = 512MB

-- Connection settings
max_connections = 200
max_worker_processes = 8

-- Query performance
random_page_cost = 1.1                  # For SSD
effective_io_concurrency = 200          # For SSD

-- WAL settings
wal_buffers = 16MB
checkpoint_completion_target = 0.9

-- Logging
log_statement = 'all'                   # For debugging
log_duration = on
log_line_prefix = '%t [%p]: [%l-1] user=%u,db=%d,app=%a,client=%h '
log_checkpoints = on
log_connections = on
log_disconnections = on
log_lock_waits = on
log_temp_files = 0

-- Autovacuum
autovacuum = on
autovacuum_max_workers = 3
autovacuum_naptime = 1min
```

**Connection Pooling with PgBouncer:**

```bash
# Install PgBouncer
sudo apt install -y pgbouncer

# Configure
sudo nano /etc/pgbouncer/pgbouncer.ini
```

```ini
[databases]
zipparts_prod = host=localhost port=5432 dbname=zipparts_prod

[pgbouncer]
listen_addr = 127.0.0.1
listen_port = 6432
auth_type = md5
auth_file = /etc/pgbouncer/userlist.txt
pool_mode = transaction
max_client_conn = 1000
default_pool_size = 25
min_pool_size = 5
reserve_pool_size = 5
reserve_pool_timeout = 3
max_db_connections = 100
```

---

## 6. SSL/TLS Configuration

### Option A: Let's Encrypt (Free)

```bash
# Install Certbot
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

# Certificates location:
# /etc/letsencrypt/live/yourdomain.com/
#   - fullchain.pem (certificate + chain)
#   - privkey.pem (private key)
#   - chain.pem (chain)
#   - cert.pem (certificate only)
```

**Auto-renewal Setup:**

```bash
# Test renewal
sudo certbot renew --dry-run

# Setup automatic renewal
sudo systemctl enable certbot.timer
sudo systemctl start certbot.timer

# Check timer status
sudo systemctl status certbot.timer

# Manual renewal
sudo certbot renew
```

### Option B: Cloudflare SSL (Easiest)

1. **Add Domain to Cloudflare:**
   - Sign up at cloudflare.com
   - Add your domain
   - Update nameservers at your registrar

2. **Configure DNS:**
   ```
   Type    Name    Content           Proxy
   A       @       your-server-ip    Yes
   A       www     your-server-ip    Yes
   A       api     your-server-ip    Yes
   ```

3. **SSL/TLS Settings:**
   - SSL/TLS encryption mode: **Full (strict)**
   - Always Use HTTPS: **On**
   - Minimum TLS Version: **1.2**
   - Opportunistic Encryption: **On**

4. **Origin Certificate (Optional):**
   ```bash
   # Download origin certificate from Cloudflare
   # Use for server-to-server communication
   ```

### SSL Configuration Best Practices

```bash
# Generate strong DH parameters (takes time)
sudo openssl dhparam -out /etc/ssl/certs/dhparam.pem 4096

# Test SSL configuration
sudo openssl s_client -connect yourdomain.com:443 -servername yourdomain.com
```

---

## 7. Nginx Reverse Proxy Setup

### Step 1: Install Nginx

```bash
# Install Nginx
sudo apt install -y nginx

# Start and enable
sudo systemctl start nginx
sudo systemctl enable nginx

# Check status
sudo systemctl status nginx
```

### Step 2: Configure Nginx

```bash
# Remove default site
sudo rm /etc/nginx/sites-enabled/default

# Create production configuration
sudo nano /etc/nginx/sites-available/zipparts
```

**Complete Nginx Configuration:**

```nginx
# Rate limiting zones
limit_req_zone $binary_remote_addr zone=api_limit:10m rate=10r/s;
limit_req_zone $binary_remote_addr zone=general_limit:10m rate=30r/s;

# Upstream servers
upstream backend {
    least_conn;
    server 127.0.0.1:4000 max_fails=3 fail_timeout=30s;
    keepalive 32;
}

upstream frontend {
    least_conn;
    server 127.0.0.1:3000 max_fails=3 fail_timeout=30s;
    keepalive 32;
}

# HTTP to HTTPS redirect
server {
    listen 80;
    listen [::]:80;
    server_name yourdomain.com www.yourdomain.com api.yourdomain.com;
    
    # Let's Encrypt challenge
    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }
    
    # Health check (for load balancers)
    location /health {
        access_log off;
        return 200 "healthy\n";
        add_header Content-Type text/plain;
    }
    
    # Redirect all other traffic
    location / {
        return 301 https://$server_name$request_uri;
    }
}

# Frontend - HTTPS
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;

    # SSL Configuration
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_trusted_certificate /etc/letsencrypt/live/yourdomain.com/chain.pem;
    
    # SSL Security
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers 'ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384:ECDHE-ECDSA-CHACHA20-POLY1305:ECDHE-RSA-CHACHA20-POLY1305';
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    ssl_session_tickets off;
    ssl_stapling on;
    ssl_stapling_verify on;
    ssl_dhparam /etc/ssl/certs/dhparam.pem;
    
    # OCSP Stapling
    resolver 8.8.8.8 8.8.4.4 valid=300s;
    resolver_timeout 5s;
    
    # Security Headers
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
    add_header Content-Security-Policy "default-src 'self' http: https: data: blob: 'unsafe-inline' 'unsafe-eval'; frame-ancestors 'self';" always;
    add_header Permissions-Policy "geolocation=(), microphone=(), camera=()" always;
    
    # Gzip compression
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_min_length 1000;
    gzip_types
        text/plain
        text/css
        text/xml
        text/javascript
        application/json
        application/javascript
        application/xml+rss
        application/rss+xml
        font/truetype
        font/opentype
        application/vnd.ms-fontobject
        image/svg+xml;
    
    # Brotli compression (if installed)
    # brotli on;
    # brotli_comp_level 6;
    # brotli_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
    
    # Rate limiting
    limit_req zone=general_limit burst=50 nodelay;
    
    # Frontend
    location / {
        proxy_pass http://frontend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Port $server_port;
        proxy_cache_bypass $http_upgrade;
        proxy_read_timeout 300s;
        proxy_connect_timeout 75s;
        proxy_buffering on;
        proxy_buffer_size 4k;
        proxy_buffers 8 4k;
        proxy_busy_buffers_size 8k;
    }
    
    # Static assets caching
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot|webp|avif)$ {
        proxy_pass http://frontend;
        expires 1y;
        add_header Cache-Control "public, immutable";
        access_log off;
        add_header Vary "Accept-Encoding";
    }
    
    # Health check
    location /health {
        access_log off;
        proxy_pass http://frontend;
        proxy_set_header Host $host;
    }
    
    # Deny access to hidden files
    location ~ /\. {
        deny all;
        access_log off;
        log_not_found off;
    }
}

# Backend API - HTTPS
server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name api.yourdomain.com;

    # SSL Configuration (same as above)
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    ssl_trusted_certificate /etc/letsencrypt/live/yourdomain.com/chain.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_ciphers 'ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384';
    ssl_prefer_server_ciphers off;
    ssl_session_cache shared:SSL:10m;
    ssl_session_timeout 10m;
    ssl_stapling on;
    ssl_stapling_verify on;
    ssl_dhparam /etc/ssl/certs/dhparam.pem;
    
    # Security Headers
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    # Rate limiting
    limit_req zone=api_limit burst=20 nodelay;
    
    # Increase timeouts for API
    proxy_read_timeout 300s;
    proxy_connect_timeout 75s;
    proxy_send_timeout 300s;
    
    # Backend API
    location / {
        proxy_pass http://backend;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-Host $host;
        proxy_set_header X-Forwarded-Port $server_port;
        proxy_set_header Connection "";
        proxy_buffering off;
        
        # CORS headers
        add_header Access-Control-Allow-Origin $http_origin always;
        add_header Access-Control-Allow-Methods "GET, POST, PUT, DELETE, OPTIONS, PATCH" always;
        add_header Access-Control-Allow-Headers "Authorization, Content-Type, X-Requested-With" always;
        add_header Access-Control-Allow-Credentials true always;
        add_header Access-Control-Max-Age 3600 always;
        
        if ($request_method = OPTIONS) {
            return 204;
        }
    }
    
    # Health check
    location /health {
        access_log off;
        proxy_pass http://backend/health;
        proxy_set_header Host $host;
    }
    
    # Webhook endpoints (no rate limiting)
    location /api/v1/webhooks {
        limit_req off;
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

### Step 3: Optimize Nginx

```bash
# Edit main Nginx configuration
sudo nano /etc/nginx/nginx.conf
```

**Nginx Main Configuration:**
```nginx
user www-data;
worker_processes auto;
pid /run/nginx.pid;
include /etc/nginx/modules-enabled/*.conf;

events {
    worker_connections 2048;
    use epoll;
    multi_accept on;
}

http {
    # Basic settings
    sendfile on;
    tcp_nopush on;
    tcp_nodelay on;
    keepalive_timeout 65;
    types_hash_max_size 2048;
    server_tokens off;
    
    # Buffer sizes
    client_body_buffer_size 128k;
    client_max_body_size 20M;
    client_header_buffer_size 1k;
    large_client_header_buffers 4 16k;
    
    # Timeouts
    client_body_timeout 12;
    client_header_timeout 12;
    keepalive_timeout 15;
    send_timeout 10;
    
    # MIME types
    include /etc/nginx/mime.types;
    default_type application/octet-stream;
    
    # Logging
    log_format main '$remote_addr - $remote_user [$time_local] "$request" '
                    '$status $body_bytes_sent "$http_referer" '
                    '"$http_user_agent" "$http_x_forwarded_for" '
                    'rt=$request_time uct="$upstream_connect_time" '
                    'uht="$upstream_header_time" urt="$upstream_response_time"';
    
    access_log /var/log/nginx/access.log main;
    error_log /var/log/nginx/error.log warn;
    
    # Gzip
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_min_length 1000;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
    
    # Include site configurations
    include /etc/nginx/conf.d/*.conf;
    include /etc/nginx/sites-enabled/*;
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/zipparts /etc/nginx/sites-enabled/

# Test configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

---

## 8. Application Deployment

### Step 1: Prepare Application Directory

```bash
# Create application directory
sudo mkdir -p /home/zipparts/app
sudo chown -R zipparts:zipparts /home/zipparts/app
cd /home/zipparts/app

# Clone repository
git clone <your-repository-url> .

# Or upload via SCP
# scp -r ./ZipParts zipparts@your-server:/home/zipparts/app
```

### Step 2: Setup Environment

```bash
cd /home/zipparts/app

# Copy environment template
cp .env.example .env.production

# Edit with production values
nano .env.production

# Secure file permissions
chmod 600 .env.production
```

### Step 3: Generate Secrets

```bash
# Generate JWT secrets
echo "JWT_SECRET=$(openssl rand -base64 32)" >> .env.production
echo "JWT_REFRESH_SECRET=$(openssl rand -base64 32)" >> .env.production

# Generate database password
echo "POSTGRES_PASSWORD=$(openssl rand -base64 24)" >> .env.production

# Generate Redis password (if using)
echo "REDIS_PASSWORD=$(openssl rand -base64 24)" >> .env.production
```

### Step 4: Build and Deploy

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

### Step 5: Run Migrations

```bash
# Wait for services to be ready
sleep 15

# Run migrations
docker compose -f docker/docker-compose.prod.yml exec -T backend npx prisma migrate deploy

# Generate Prisma Client
docker compose -f docker/docker-compose.prod.yml exec -T backend npx prisma generate

# Verify database connection
docker compose -f docker/docker-compose.prod.yml exec backend npx prisma db pull
```

### Step 6: Verify Deployment

```bash
# Check backend health
curl https://api.yourdomain.com/health

# Check frontend
curl https://yourdomain.com/health

# Test API endpoint
curl https://api.yourdomain.com/api/v1/auth/login \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test"}'
```

---

## 9. Environment Configuration

### Complete Production Environment File

```bash
# .env.production

# ============================================
# SERVER CONFIGURATION
# ============================================
NODE_ENV=production
TZ=UTC

# ============================================
# DATABASE CONFIGURATION
# ============================================
POSTGRES_USER=zipparts_prod
POSTGRES_PASSWORD=<GENERATED_STRONG_PASSWORD>
POSTGRES_DB=zipparts_prod
POSTGRES_PORT=5432
DATABASE_URL=postgresql://zipparts_prod:<PASSWORD>@postgres:5432/zipparts_prod?schema=public&sslmode=require

# For managed database (AWS RDS, etc.)
# DATABASE_URL=postgresql://user:password@host:5432/database?sslmode=require

# ============================================
# REDIS CONFIGURATION
# ============================================
REDIS_URL=redis://redis:6379
REDIS_PASSWORD=<GENERATED_PASSWORD>
REDIS_PORT=6379

# ============================================
# JWT CONFIGURATION
# ============================================
JWT_SECRET=<GENERATED_32_CHAR_SECRET>
JWT_REFRESH_SECRET=<GENERATED_32_CHAR_SECRET>
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# ============================================
# OAUTH CONFIGURATION
# ============================================
GOOGLE_CLIENT_ID=<PRODUCTION_CLIENT_ID>
GOOGLE_CLIENT_SECRET=<PRODUCTION_CLIENT_SECRET>
FACEBOOK_APP_ID=<PRODUCTION_APP_ID>
FACEBOOK_APP_SECRET=<PRODUCTION_APP_SECRET>
OAUTH_CALLBACK_URL=https://api.yourdomain.com/api/v1/auth/oauth/callback

# ============================================
# EMAIL CONFIGURATION
# ============================================
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=<SENDGRID_API_KEY>
EMAIL_FROM=noreply@yourdomain.com
EMAIL_FROM_NAME=ZipParts

# Alternative: AWS SES
# SMTP_HOST=email-smtp.us-east-1.amazonaws.com
# SMTP_PORT=587
# SMTP_USER=<AWS_ACCESS_KEY>
# SMTP_PASSWORD=<AWS_SECRET_KEY>

# ============================================
# FRONTEND CONFIGURATION
# ============================================
FRONTEND_PORT=3000
VITE_API_URL=https://api.yourdomain.com/api/v1

# ============================================
# BACKEND CONFIGURATION
# ============================================
BACKEND_PORT=4000
PORT=4000

# ============================================
# CORS CONFIGURATION
# ============================================
CORS_ORIGIN=https://yourdomain.com

# ============================================
# RATE LIMITING
# ============================================
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100

# ============================================
# STRIPE CONFIGURATION
# ============================================
STRIPE_SECRET_KEY=sk_live_<YOUR_LIVE_SECRET_KEY>
STRIPE_PUBLISHABLE_KEY=pk_live_<YOUR_LIVE_PUBLISHABLE_KEY>
STRIPE_WEBHOOK_SECRET=whsec_<YOUR_WEBHOOK_SECRET>

# ============================================
# ABN LOOKUP API
# ============================================
ABN_LOOKUP_API_URL=https://abr.business.gov.au/abrxmlsearch/AbrXmlSearch.asmx
ABN_LOOKUP_API_KEY=<YOUR_ABN_API_KEY>

# ============================================
# FILE STORAGE (S3/MinIO)
# ============================================
MINIO_ENDPOINT=https://s3.yourdomain.com
MINIO_ACCESS_KEY=<ACCESS_KEY>
MINIO_SECRET_KEY=<SECRET_KEY>
MINIO_BUCKET=zipparts-uploads
MINIO_REGION=us-east-1

# ============================================
# LOGGING
# ============================================
LOG_LEVEL=info
LOG_FORMAT=json

# ============================================
# MONITORING
# ============================================
SENTRY_DSN=<YOUR_SENTRY_DSN>
NEW_RELIC_LICENSE_KEY=<YOUR_NEW_RELIC_KEY>

# ============================================
# FEATURE FLAGS
# ============================================
ENABLE_ANALYTICS=true
ENABLE_ERROR_TRACKING=true
ENABLE_PERFORMANCE_MONITORING=true
```

---

## 10. Monitoring & Logging

### Application Monitoring with PM2 (if not using Docker)

```bash
# Install PM2
npm install -g pm2

# Start application
cd /home/zipparts/app/backend
pm2 start dist/index.js --name zipparts-backend

# Save PM2 configuration
pm2 save

# Setup PM2 startup script
pm2 startup
# Follow the instructions shown

# Monitor
pm2 monit

# View logs
pm2 logs zipparts-backend

# Restart
pm2 restart zipparts-backend
```

### Setup Sentry for Error Tracking

```bash
# Install Sentry SDK
cd /home/zipparts/app/backend
npm install @sentry/node @sentry/tracing

# Configure in backend/src/index.ts
```

```typescript
import * as Sentry from "@sentry/node";
import { ProfilingIntegration } from "@sentry/profiling-node";

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  integrations: [
    new ProfilingIntegration(),
  ],
  tracesSampleRate: 1.0,
  profilesSampleRate: 1.0,
});
```

### Setup Log Aggregation

**Option 1: Using Docker Logs**

```bash
# View logs
docker compose -f docker/docker-compose.prod.yml logs -f

# Export logs
docker compose -f docker/docker-compose.prod.yml logs > /var/log/zipparts/app.log
```

**Option 2: Using ELK Stack**

```bash
# Install Filebeat
wget -qO - https://artifacts.elastic.co/GPG-KEY-elasticsearch | sudo apt-key add -
echo "deb https://artifacts.elastic.co/packages/7.x/apt stable main" | sudo tee /etc/apt/sources.list.d/elastic-7.x.list
sudo apt update
sudo apt install -y filebeat

# Configure Filebeat
sudo nano /etc/filebeat/filebeat.yml
```

**Option 3: Using CloudWatch (AWS)**

```bash
# Install CloudWatch agent
wget https://s3.amazonaws.com/amazoncloudwatch-agent/ubuntu/amd64/latest/amazon-cloudwatch-agent.deb
sudo dpkg -i amazon-cloudwatch-agent.deb

# Configure
sudo /opt/aws/amazon-cloudwatch-agent/bin/amazon-cloudwatch-agent-ctl -a fetch-config -m ec2 -s -c file:/opt/aws/amazon-cloudwatch-agent/etc/amazon-cloudwatch-agent.json
```

### Setup Uptime Monitoring

**Using UptimeRobot (Free):**
1. Sign up at uptimerobot.com
2. Add monitors:
   - HTTPS Monitor: https://yourdomain.com
   - HTTPS Monitor: https://api.yourdomain.com/health
3. Set alert contacts

**Using Pingdom:**
1. Create account
2. Add HTTP(S) checks
3. Configure alerts

---

## 11. Backup & Disaster Recovery

### Database Backup Script

```bash
# Create backup directory
mkdir -p /home/zipparts/backups
cd /home/zipparts/app

# Create backup script
nano docker/scripts/backup-db.sh
```

```bash
#!/bin/bash
# Database Backup Script

set -e

BACKUP_DIR="/home/zipparts/backups"
DATE=$(date +%Y%m%d_%H%M%S)
TIMESTAMP=$(date +%Y-%m-%d)
RETENTION_DAYS=30

# Create backup directory
mkdir -p $BACKUP_DIR/$TIMESTAMP

# Backup database
echo "Creating database backup..."
docker compose -f docker/docker-compose.prod.yml exec -T postgres \
    pg_dump -U zipparts_prod zipparts_prod | \
    gzip > $BACKUP_DIR/$TIMESTAMP/zipparts_db_$DATE.sql.gz

# Backup Redis (if needed)
echo "Creating Redis backup..."
docker compose -f docker/docker-compose.prod.yml exec -T redis \
    redis-cli --rdb - | \
    gzip > $BACKUP_DIR/$TIMESTAMP/redis_$DATE.rdb.gz

# Upload to S3 (if configured)
if [ -n "$AWS_ACCESS_KEY_ID" ]; then
    echo "Uploading to S3..."
    aws s3 cp $BACKUP_DIR/$TIMESTAMP/zipparts_db_$DATE.sql.gz \
        s3://your-backup-bucket/database/$TIMESTAMP/
    aws s3 cp $BACKUP_DIR/$TIMESTAMP/redis_$DATE.rdb.gz \
        s3://your-backup-bucket/redis/$TIMESTAMP/
fi

# Cleanup old backups
echo "Cleaning up old backups..."
find $BACKUP_DIR -type d -mtime +$RETENTION_DAYS -exec rm -rf {} + 2>/dev/null || true
find $BACKUP_DIR -type f -mtime +$RETENTION_DAYS -delete

echo "Backup completed: $BACKUP_DIR/$TIMESTAMP"
```

```bash
chmod +x docker/scripts/backup-db.sh

# Schedule daily backups at 2 AM
crontab -e
```

```bash
# Add this line:
0 2 * * * /home/zipparts/app/docker/scripts/backup-db.sh >> /var/log/zipparts/backup.log 2>&1
```

### Database Restore Script

```bash
nano docker/scripts/restore-db.sh
```

```bash
#!/bin/bash
# Database Restore Script

set -e

if [ -z "$1" ]; then
    echo "Usage: ./restore-db.sh <backup-file.sql.gz>"
    exit 1
fi

BACKUP_FILE=$1

if [ ! -f "$BACKUP_FILE" ]; then
    echo "Error: Backup file not found: $BACKUP_FILE"
    exit 1
fi

echo "⚠️  WARNING: This will restore database from backup!"
read -p "Are you sure? Type 'yes' to continue: " confirm

if [ "$confirm" != "yes" ]; then
    echo "Restore cancelled."
    exit 0
fi

echo "Restoring database from $BACKUP_FILE..."

# Stop backend to prevent connections
docker compose -f docker/docker-compose.prod.yml stop backend

# Restore database
gunzip -c $BACKUP_FILE | \
    docker compose -f docker/docker-compose.prod.yml exec -T postgres \
    psql -U zipparts_prod zipparts_prod

# Start backend
docker compose -f docker/docker-compose.prod.yml start backend

echo "Database restored successfully!"
```

### Application Code Backup

```bash
# Use Git for version control
git remote add origin <your-repo-url>
git push -u origin main

# Tag releases
git tag -a v1.0.0 -m "Production release v1.0.0"
git push origin v1.0.0
```

### Disaster Recovery Plan

1. **RTO (Recovery Time Objective):** 4 hours
2. **RPO (Recovery Point Objective):** 24 hours

**Recovery Steps:**
```bash
# 1. Provision new server
# 2. Restore from backup
./restore-db.sh /path/to/backup.sql.gz

# 3. Deploy application
git clone <repo>
docker compose -f docker/docker-compose.prod.yml up -d

# 4. Verify functionality
curl https://api.yourdomain.com/health
```

---

## 12. Performance Optimization

### Database Optimization

```sql
-- Analyze tables regularly
ANALYZE;

-- Create indexes for common queries
CREATE INDEX CONCURRENTLY idx_part_requests_user_status 
ON part_requests(user_id, status);

CREATE INDEX CONCURRENTLY idx_part_requests_expires 
ON part_requests(expires_at) WHERE status = 'ACTIVE';

-- Vacuum regularly
VACUUM ANALYZE;

-- Check table sizes
SELECT 
    schemaname,
    tablename,
    pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
FROM pg_tables
WHERE schemaname = 'public'
ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC;
```

### Redis Optimization

```bash
# Configure Redis for production
nano docker/redis/redis.conf
```

```conf
# Memory management
maxmemory 2gb
maxmemory-policy allkeys-lru

# Persistence
save 900 1
save 300 10
save 60 10000

# Performance
tcp-backlog 511
timeout 0
tcp-keepalive 300
```

### Application Optimization

**Enable Compression:**
```bash
# Already configured in Nginx
# Consider enabling Brotli
sudo apt install -y nginx-module-brotli
```

**CDN Setup (Cloudflare):**
1. Enable Cloudflare CDN
2. Cache static assets
3. Enable Auto Minify
4. Enable Rocket Loader

**Image Optimization:**
```bash
# Install image optimization tools
sudo apt install -y imagemagick jpegoptim optipng

# Optimize images before upload
# Use services like Cloudinary or Imgix
```

---

## 13. Scaling Strategies

### Horizontal Scaling

**Load Balancer Setup:**

```nginx
# /etc/nginx/nginx.conf
upstream backend {
    least_conn;
    server backend1:4000 max_fails=3 fail_timeout=30s;
    server backend2:4000 max_fails=3 fail_timeout=30s;
    server backend3:4000 max_fails=3 fail_timeout=30s;
    keepalive 32;
}

upstream frontend {
    least_conn;
    server frontend1:3000 max_fails=3 fail_timeout=30s;
    server frontend2:3000 max_fails=3 fail_timeout=30s;
    keepalive 32;
}
```

**Using AWS Application Load Balancer:**

```bash
# Create target groups
aws elbv2 create-target-group \
    --name zipparts-backend \
    --protocol HTTP \
    --port 4000 \
    --vpc-id vpc-xxxxx \
    --health-check-path /health

# Register instances
aws elbv2 register-targets \
    --target-group-arn arn:aws:elasticloadbalancing:... \
    --targets Id=i-xxxxx
```

### Database Scaling

**Read Replicas:**
```sql
-- Setup read replica in PostgreSQL
-- Update application to use read replicas for SELECT queries
```

**Connection Pooling:**
```bash
# Use PgBouncer (already configured above)
# Update DATABASE_URL to use PgBouncer port
DATABASE_URL=postgresql://user:pass@localhost:6432/dbname
```

### Caching Strategy

```bash
# Redis caching layers
# 1. Application cache (Redis)
# 2. CDN cache (Cloudflare)
# 3. Browser cache (HTTP headers)
```

---

## 14. CI/CD Pipeline

### GitHub Actions Workflow

```yaml
# .github/workflows/deploy-production.yml
name: Deploy to Production

on:
  push:
    branches: [main]
    tags:
      - 'v*'

env:
  REGISTRY: ghcr.io
  IMAGE_NAME: ${{ github.repository }}

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: |
          cd backend && npm ci
          cd ../frontend && npm ci
      
      - name: Run tests
        run: |
          cd backend && npm test
          cd ../frontend && npm test

  build:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v2
      
      - name: Login to Container Registry
        uses: docker/login-action@v2
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      
      - name: Build and push backend
        uses: docker/build-push-action@v4
        with:
          context: ./backend
          push: true
          tags: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}-backend:latest
          cache-from: type=registry,ref=${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}-backend:buildcache
          cache-to: type=registry,ref=${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}-backend:buildcache,mode=max
      
      - name: Build and push frontend
        uses: docker/build-push-action@v4
        with:
          context: ./frontend
          push: true
          tags: ${{ env.REGISTRY }}/${{ env.IMAGE_NAME }}-frontend:latest

  deploy:
    needs: build
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
      - uses: actions/checkout@v3
      
      - name: Deploy to production server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.PROD_HOST }}
          username: ${{ secrets.PROD_USER }}
          key: ${{ secrets.PROD_SSH_KEY }}
          script: |
            cd /home/zipparts/app
            git pull origin main
            docker compose -f docker/docker-compose.prod.yml pull
            docker compose -f docker/docker-compose.prod.yml up -d
            docker compose -f docker/docker-compose.prod.yml exec -T backend npx prisma migrate deploy
```

### GitLab CI/CD

```yaml
# .gitlab-ci.yml
stages:
  - test
  - build
  - deploy

variables:
  DOCKER_DRIVER: overlay2
  DOCKER_TLS_CERTDIR: "/certs"

test:
  stage: test
  image: node:18
  script:
    - cd backend && npm ci && npm test
    - cd ../frontend && npm ci && npm test

build-backend:
  stage: build
  image: docker:latest
  services:
    - docker:dind
  script:
    - cd backend
    - docker build -t $CI_REGISTRY_IMAGE/backend:$CI_COMMIT_SHORT_SHA .
    - docker push $CI_REGISTRY_IMAGE/backend:$CI_COMMIT_SHORT_SHA

build-frontend:
  stage: build
  image: docker:latest
  services:
    - docker:dind
  script:
    - cd frontend
    - docker build -t $CI_REGISTRY_IMAGE/frontend:$CI_COMMIT_SHORT_SHA .
    - docker push $CI_REGISTRY_IMAGE/frontend:$CI_COMMIT_SHORT_SHA

deploy-production:
  stage: deploy
  image: alpine:latest
  only:
    - main
  script:
    - apk add --no-cache openssh-client
    - eval $(ssh-agent -s)
    - echo "$SSH_PRIVATE_KEY" | tr -d '\r' | ssh-add -
    - mkdir -p ~/.ssh
    - chmod 700 ~/.ssh
    - ssh-keyscan $PROD_SERVER >> ~/.ssh/known_hosts
    - ssh $PROD_USER@$PROD_SERVER "cd /home/zipparts/app && git pull && docker compose -f docker/docker-compose.prod.yml up -d"
```

---

## 15. Maintenance Procedures

### Daily Tasks

```bash
# Check service status
docker compose -f docker/docker-compose.prod.yml ps

# Check disk space
df -h

# Check memory usage
free -h

# Review error logs
docker compose -f docker/docker-compose.prod.yml logs --tail=100 | grep -i error
```

### Weekly Tasks

```bash
# Update system packages
sudo apt update && sudo apt upgrade -y

# Update Docker images
docker compose -f docker/docker-compose.prod.yml pull

# Review backup logs
tail -100 /var/log/zipparts/backup.log

# Check database size
docker compose -f docker/docker-compose.prod.yml exec postgres \
    psql -U zipparts_prod -c "SELECT pg_size_pretty(pg_database_size('zipparts_prod'));"

# Analyze database
docker compose -f docker/docker-compose.prod.yml exec postgres \
    psql -U zipparts_prod -c "ANALYZE;"
```

### Monthly Tasks

```bash
# Security audit
sudo apt audit
sudo rkhunter --check
sudo chkrootkit

# Review access logs
sudo tail -1000 /var/log/nginx/access.log | awk '{print $1}' | sort | uniq -c | sort -rn | head -20

# Database maintenance
docker compose -f docker/docker-compose.prod.yml exec postgres \
    psql -U zipparts_prod -c "VACUUM ANALYZE;"

# Update dependencies
cd backend && npm update
cd ../frontend && npm update

# Review and rotate logs
sudo logrotate -f /etc/logrotate.d/docker-containers
```

---

## 16. Troubleshooting Guide

### Common Issues

#### Issue: Services Won't Start

```bash
# Check Docker status
sudo systemctl status docker

# Check container logs
docker compose -f docker/docker-compose.prod.yml logs

# Check disk space
df -h

# Check memory
free -h

# Restart Docker
sudo systemctl restart docker
```

#### Issue: Database Connection Failed

```bash
# Check PostgreSQL is running
docker compose -f docker/docker-compose.prod.yml ps postgres

# Check connection string
docker compose -f docker/docker-compose.prod.yml exec backend env | grep DATABASE_URL

# Test connection
docker compose -f docker/docker-compose.prod.yml exec postgres \
    psql -U zipparts_prod -d zipparts_prod -c "SELECT 1;"

# Check PostgreSQL logs
docker compose -f docker/docker-compose.prod.yml logs postgres
```

#### Issue: High Memory Usage

```bash
# Check container resource usage
docker stats

# Check system memory
free -h
cat /proc/meminfo

# Identify memory leaks
docker compose -f docker/docker-compose.prod.yml exec backend \
    node --expose-gc --max-old-space-size=2048 dist/index.js

# Restart services
docker compose -f docker/docker-compose.prod.yml restart
```

#### Issue: Slow Performance

```bash
# Check database queries
docker compose -f docker/docker-compose.prod.yml exec postgres \
    psql -U zipparts_prod -c "SELECT * FROM pg_stat_activity WHERE state = 'active';"

# Check slow queries
docker compose -f docker/docker-compose.prod.yml exec postgres \
    psql -U zipparts_prod -c "SELECT * FROM pg_stat_statements ORDER BY total_time DESC LIMIT 10;"

# Check Nginx access times
sudo tail -1000 /var/log/nginx/access.log | awk '{print $NF}' | sort -n

# Check Redis performance
docker compose -f docker/docker-compose.prod.yml exec redis redis-cli INFO stats
```

#### Issue: SSL Certificate Expired

```bash
# Renew certificate
sudo certbot renew

# Reload Nginx
sudo systemctl reload nginx

# Verify certificate
openssl s_client -connect yourdomain.com:443 -servername yourdomain.com
```

---

## 📊 Performance Benchmarks

### Expected Performance

- **API Response Time:** < 200ms (p95)
- **Page Load Time:** < 2s (First Contentful Paint)
- **Database Query Time:** < 50ms (average)
- **Uptime:** 99.9%+

### Monitoring Metrics

- CPU usage: < 70%
- Memory usage: < 80%
- Disk I/O: < 80%
- Network: Monitor bandwidth
- Database connections: < 80% of max

---

## 💰 Cost Optimization

### Server Costs

**DigitalOcean (Recommended for Start):**
- 8GB RAM / 4 vCPU: $48/month
- Managed Database: $15/month
- Total: ~$63/month

**AWS (Scalable):**
- t3.large: $60/month
- RDS db.t3.medium: $60/month
- S3 storage: ~$5/month
- Total: ~$125/month

### Optimization Tips

1. Use reserved instances (AWS) for 30-40% savings
2. Enable auto-scaling to reduce costs during low traffic
3. Use CDN to reduce server load
4. Optimize database queries
5. Use caching aggressively
6. Monitor and remove unused resources

---

## 📞 Support & Escalation

### Emergency Contacts

- **Server Provider Support:** [Contact]
- **Domain Registrar:** [Contact]
- **SSL Provider:** [Contact]
- **Database Provider:** [Contact]

### Escalation Procedures

1. **Level 1:** Check logs and restart services
2. **Level 2:** Review configuration and rollback if needed
3. **Level 3:** Contact support and implement disaster recovery

---

**This comprehensive guide covers all aspects of production deployment. Follow step-by-step for a secure, scalable production environment! 🚀**
