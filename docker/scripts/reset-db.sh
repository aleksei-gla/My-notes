#!/bin/bash

# Database Reset Script

set -e

echo "⚠️  WARNING: This will reset the database and remove all data!"
read -p "Are you sure you want to continue? (yes/no): " confirm

if [ "$confirm" != "yes" ]; then
    echo "Cancelled."
    exit 0
fi

echo "🗑️  Resetting database..."

# Stop backend if running
docker compose stop backend || true

# Remove database volume
docker compose down -v postgres || true

# Start postgres
docker compose up -d postgres

# Wait for postgres to be ready
echo "⏳ Waiting for PostgreSQL to be ready..."
sleep 10

# Run migrations
echo "📊 Running migrations..."
docker compose exec backend npx prisma migrate deploy || echo "Run migrations manually after backend starts"

echo "✅ Database reset complete!"
