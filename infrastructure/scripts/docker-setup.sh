#!/bin/bash

# ZipParts Docker Setup Script

set -e

echo "🚀 Setting up ZipParts with Docker..."

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}❌ Docker is not installed. Please install Docker first.${NC}"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo -e "${RED}❌ Docker Compose is not installed. Please install Docker Compose first.${NC}"
    exit 1
fi

# Check if .env file exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file not found. Creating from .env.example...${NC}"
    cp .env.example .env
    echo -e "${YELLOW}⚠️  Please update .env with your configuration before continuing.${NC}"
    echo ""
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p infrastructure/docker/postgres
mkdir -p infrastructure/docker/redis
mkdir -p infrastructure/nginx
mkdir -p infrastructure/scripts

# Build and start services
echo "🐳 Building Docker images..."
docker compose build

echo "🚀 Starting services..."
docker compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check service health
echo "🏥 Checking service health..."
docker compose ps

# Run database migrations
echo "📊 Running database migrations..."
docker compose exec backend npx prisma migrate deploy || echo -e "${YELLOW}⚠️  Migrations may need to be run manually${NC}"

echo ""
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo "🌐 Services are running:"
echo "   Frontend: http://localhost:3000"
echo "   Backend API: http://localhost:4000"
echo "   Nginx: http://localhost"
echo "   PostgreSQL: localhost:5432"
echo "   Redis: localhost:6379"
echo ""
echo "📝 Useful commands:"
echo "   docker compose logs -f          # View logs"
echo "   docker compose ps              # View running services"
echo "   docker compose down            # Stop services"
echo "   docker compose restart backend # Restart backend"
echo ""
