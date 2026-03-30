#!/bin/bash

# ZipParts Setup Script
echo "🚀 Setting up ZipParts..."

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "⚠️  Please update .env with your configuration before continuing."
fi

# Start Docker services
echo "🐳 Starting Docker services..."
docker-compose up -d postgres redis minio

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Run database migrations
echo "📊 Running database migrations..."
echo "⚠️  Please run migrations for each service manually:"
echo "   cd packages/auth-service && npx prisma migrate dev"
echo "   cd packages/users-service && npx prisma migrate dev"
echo "   cd packages/parts-service && npx prisma migrate dev"
echo "   cd packages/billing-service && npx prisma migrate dev"
echo "   cd packages/chat-service && npx prisma migrate dev"
echo "   cd packages/notification-service && npx prisma migrate dev"

echo "✅ Setup complete!"
echo "🌐 Frontend: http://localhost:5173"
echo "🔌 API Gateway: http://localhost:3000"
echo "📦 MinIO Console: http://localhost:9001"
