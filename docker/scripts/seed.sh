#!/bin/bash

# Database Seeding Script

set -e

echo "🌱 Seeding database..."

# Check if backend container is running
if ! docker compose ps backend | grep -q "Up"; then
    echo "❌ Backend container is not running. Please start it first with 'docker compose up -d'"
    exit 1
fi

# Run seed script if it exists
if docker compose exec backend test -f "prisma/seed.ts" || docker compose exec backend test -f "prisma/seed.js"; then
    echo "Running seed script..."
    docker compose exec backend npx tsx prisma/seed.ts || docker compose exec backend node prisma/seed.js
    echo "✅ Database seeded successfully!"
else
    echo "⚠️  No seed script found. Skipping seeding."
fi
