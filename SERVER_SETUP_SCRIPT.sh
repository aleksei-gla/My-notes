#!/bin/bash

# ZipParts - Complete Server Setup Script
# Run this on a fresh Ubuntu 22.04 server
# Usage: bash SERVER_SETUP_SCRIPT.sh

set -e

echo "🚀 ZipParts Server Setup Script"
echo "================================"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Check if running as root
if [ "$EUID" -ne 0 ]; then 
    echo -e "${RED}Please run as root or use sudo${NC}"
    exit 1
fi

echo -e "${BLUE}Step 1: Updating system...${NC}"
apt update && apt upgrade -y

echo -e "${BLUE}Step 2: Installing Docker...${NC}"
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
    echo -e "${GREEN}✅ Docker installed${NC}"
else
    echo -e "${YELLOW}⚠️  Docker already installed${NC}"
fi

echo -e "${BLUE}Step 3: Installing Docker Compose...${NC}"
if ! command -v docker compose &> /dev/null; then
    apt install docker-compose-plugin -y
    echo -e "${GREEN}✅ Docker Compose installed${NC}"
else
    echo -e "${YELLOW}⚠️  Docker Compose already installed${NC}"
fi

echo -e "${BLUE}Step 4: Installing Git...${NC}"
apt install git -y

echo -e "${BLUE}Step 5: Installing UFW Firewall...${NC}"
apt install ufw -y

echo -e "${BLUE}Step 6: Configuring Firewall...${NC}"
# Allow SSH first (important!)
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw allow 3000/tcp
ufw allow 4000/tcp
ufw --force enable
echo -e "${GREEN}✅ Firewall configured${NC}"

echo -e "${BLUE}Step 7: Creating app directory...${NC}"
mkdir -p /home/app
cd /home/app

echo ""
echo -e "${GREEN}✅ Basic setup complete!${NC}"
echo ""
echo -e "${YELLOW}Next steps:${NC}"
echo "1. Clone your repository:"
echo "   cd /home/app"
echo "   git clone YOUR_REPO_URL ZipParts"
echo ""
echo "2. Copy Prisma schema:"
echo "   cd ZipParts"
echo "   cp -r packages/shared-types/prisma backend/prisma"
echo ""
echo "3. Create .env file:"
echo "   cp .env.example .env"
echo "   nano .env"
echo ""
echo "4. Start services:"
echo "   docker compose up -d"
echo ""
echo "5. Run migrations:"
echo "   docker compose exec backend npx prisma migrate deploy"
echo ""
echo -e "${GREEN}Setup script completed!${NC}"
