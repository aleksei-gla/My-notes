#!/bin/bash

# Database Migration Script

set -e

echo "📊 Running database migrations..."

# Check if backend container is running
if ! docker compose ps backend 2>/dev/null | grep -q "Up"; then
    echo "❌ Backend container is not running. Please start it first with 'docker compose up -d'"
    exit 1
fi

# Run migrations
echo "Running Prisma migrations..."
docker compose exec backend npx prisma migrate deploy

echo "✅ Migrations completed successfully!"
