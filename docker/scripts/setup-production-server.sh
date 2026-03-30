#!/bin/bash

# Complete Production Server Setup Script
# Run this script on a fresh Ubuntu 22.04 server

set -e

echo "🚀 Starting Production Server Setup for ZipParts..."

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m'

# Check if running as root
if [ "$EUID" -eq 0 ]; then 
    echo -e "${RED}❌ Please do not run as root. Run as a user with sudo privileges.${NC}"
    exit 1
fi

# Update system
echo -e "${BLUE}📦 Updating system packages...${NC}"
sudo apt update && sudo apt upgrade -y

# Install essential tools
echo -e "${BLUE}📦 Installing essential tools...${NC}"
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
    build-essential \
    ufw \
    fail2ban \
    unattended-upgrades

# Configure firewall
echo -e "${BLUE}🔥 Configuring firewall...${NC}"
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw --force enable

# Install Docker
echo -e "${BLUE}🐳 Installing Docker...${NC}"
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    sudo sh get-docker.sh
    sudo usermod -aG docker $USER
    rm get-docker.sh
    echo -e "${GREEN}✅ Docker installed${NC}"
else
    echo -e "${YELLOW}⚠️  Docker already installed${NC}"
fi

# Install Docker Compose
echo -e "${BLUE}🐳 Installing Docker Compose...${NC}"
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    DOCKER_COMPOSE_VERSION=$(curl -s https://api.github.com/repos/docker/compose/releases/latest | grep 'tag_name' | cut -d\" -f4)
    sudo curl -L "https://github.com/docker/compose/releases/download/${DOCKER_COMPOSE_VERSION}/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
    sudo ln -s /usr/local/bin/docker-compose /usr/bin/docker-compose 2>/dev/null || true
    echo -e "${GREEN}✅ Docker Compose installed${NC}"
else
    echo -e "${YELLOW}⚠️  Docker Compose already installed${NC}"
fi

# Install Nginx
echo -e "${BLUE}🌐 Installing Nginx...${NC}"
if ! command -v nginx &> /dev/null; then
    sudo apt install -y nginx
    sudo systemctl enable nginx
    echo -e "${GREEN}✅ Nginx installed${NC}"
else
    echo -e "${YELLOW}⚠️  Nginx already installed${NC}"
fi

# Configure Fail2Ban
echo -e "${BLUE}🛡️  Configuring Fail2Ban...${NC}"
sudo cp /etc/fail2ban/jail.conf /etc/fail2ban/jail.local
sudo systemctl enable fail2ban
sudo systemctl start fail2ban

# Configure automatic updates
echo -e "${BLUE}🔄 Configuring automatic updates...${NC}"
sudo dpkg-reconfigure -plow unattended-upgrades

# Install Certbot
echo -e "${BLUE}🔒 Installing Certbot...${NC}"
sudo apt install -y certbot python3-certbot-nginx

# Create application directory
echo -e "${BLUE}📁 Creating application directory...${NC}"
mkdir -p /home/$USER/app
mkdir -p /home/$USER/backups
mkdir -p /var/log/zipparts

# Setup log rotation
echo -e "${BLUE}📝 Setting up log rotation...${NC}"
sudo tee /etc/logrotate.d/zipparts > /dev/null <<EOF
/var/log/zipparts/*.log {
    daily
    rotate 7
    compress
    delaycompress
    missingok
    notifempty
    create 0640 $USER $USER
}
EOF

# Generate SSH key for deployment (optional)
echo -e "${BLUE}🔑 Generating SSH key for deployments...${NC}"
if [ ! -f ~/.ssh/id_ed25519 ]; then
    ssh-keygen -t ed25519 -C "zipparts-deploy" -f ~/.ssh/id_ed25519 -N ""
    echo -e "${GREEN}✅ SSH key generated: ~/.ssh/id_ed25519.pub${NC}"
fi

# Summary
echo ""
echo -e "${GREEN}✅ Server setup complete!${NC}"
echo ""
echo -e "${BLUE}📋 Next steps:${NC}"
echo "1. Clone your repository:"
echo "   cd /home/$USER/app"
echo "   git clone <your-repo-url> ."
echo ""
echo "2. Create .env.production file:"
echo "   cp .env.example .env.production"
echo "   nano .env.production"
echo ""
echo "3. Setup SSL certificates:"
echo "   sudo certbot certonly --standalone -d yourdomain.com"
echo ""
echo "4. Configure Nginx:"
echo "   sudo cp docker/nginx/nginx.production.conf /etc/nginx/sites-available/zipparts"
echo "   sudo ln -s /etc/nginx/sites-available/zipparts /etc/nginx/sites-enabled/"
echo "   sudo nginx -t && sudo systemctl reload nginx"
echo ""
echo "5. Deploy application:"
echo "   ./docker/scripts/deploy-production.sh"
echo ""
echo -e "${YELLOW}⚠️  Important:${NC}"
echo "- Add your SSH public key to authorized_keys"
echo "- Configure firewall rules"
echo "- Set up monitoring"
echo "- Configure backups"
echo ""
echo -e "${GREEN}Server is ready for deployment! 🚀${NC}"
