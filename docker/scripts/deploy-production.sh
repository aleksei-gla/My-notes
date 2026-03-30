#!/bin/bash

# Production Deployment Script
# Usage: ./deploy-production.sh

set -e

echo "🚀 Starting production deployment..."

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Check if .env.production exists
if [ ! -f ../.env.production ]; then
    echo -e "${RED}❌ .env.production file not found!${NC}"
    echo "Please create .env.production from .env.example"
    exit 1
fi

# Load environment variables
export $(cat ../.env.production | grep -v '^#' | xargs)

# Backup database before deployment
echo -e "${YELLOW}📦 Creating database backup...${NC}"
./backup-db.sh || echo "⚠️  Backup failed, continuing..."

# Pull latest code
echo -e "${YELLOW}📥 Pulling latest code...${NC}"
cd ..
git pull origin main || echo "⚠️  Git pull failed, using local code"

# Build images
echo -e "${YELLOW}🔨 Building Docker images...${NC}"
docker compose -f docker/docker-compose.prod.yml build --no-cache

# Stop existing services
echo -e "${YELLOW}🛑 Stopping existing services...${NC}"
docker compose -f docker/docker-compose.prod.yml down

# Start services
echo -e "${YELLOW}🚀 Starting services...${NC}"
docker compose -f docker/docker-compose.prod.yml up -d

# Wait for services to be ready
echo -e "${YELLOW}⏳ Waiting for services to be ready...${NC}"
sleep 15

# Run migrations
echo -e "${YELLOW}📊 Running database migrations...${NC}"
docker compose -f docker/docker-compose.prod.yml exec -T backend npx prisma migrate deploy || echo "⚠️  Migrations may need manual attention"

# Health check
echo -e "${YELLOW}🏥 Running health checks...${NC}"
sleep 5

BACKEND_HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:4000/health || echo "000")
FRONTEND_HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/health || echo "000")

if [ "$BACKEND_HEALTH" = "200" ] && [ "$FRONTEND_HEALTH" = "200" ]; then
    echo -e "${GREEN}✅ Deployment successful!${NC}"
    echo ""
    echo "Services are running:"
    echo "  Frontend: http://localhost:3000"
    echo "  Backend: http://localhost:4000"
    echo ""
    docker compose -f docker/docker-compose.prod.yml ps
else
    echo -e "${RED}❌ Health checks failed!${NC}"
    echo "Backend health: $BACKEND_HEALTH"
    echo "Frontend health: $FRONTEND_HEALTH"
    echo ""
    echo "View logs:"
    echo "  docker compose -f docker/docker-compose.prod.yml logs"
    exit 1
fi
