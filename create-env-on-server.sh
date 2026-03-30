#!/bin/bash

# Create .env file on server
# Usage: bash create-env-on-server.sh

echo "🔧 Creating .env file..."

# Get server IP if not set
if [ -z "$SERVER_IP" ]; then
    read -p "Enter your server IP address: " SERVER_IP
fi

# Generate random passwords
DB_PASSWORD=$(openssl rand -base64 24 | tr -d "=+/" | cut -c1-20)
JWT_SECRET=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-32)
JWT_REFRESH_SECRET=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-32)

cat > .env << EOF
# ============================================================================
# ZipParts Environment Configuration
# Generated: $(date)
# ============================================================================

NODE_ENV=production

# Database
POSTGRES_USER=zipparts
POSTGRES_PASSWORD=${DB_PASSWORD}
POSTGRES_DB=zipparts_db
POSTGRES_PORT=5432
DATABASE_URL=postgresql://zipparts:${DB_PASSWORD}@postgres:5432/zipparts_db?schema=public

# Redis
REDIS_URL=redis://redis:6379
REDIS_PORT=6379

# Ports
PORT=4000
BACKEND_PORT=4000
FRONTEND_PORT=3000
NGINX_PORT=80

# JWT Authentication
JWT_SECRET=${JWT_SECRET}
JWT_REFRESH_SECRET=${JWT_REFRESH_SECRET}
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# API URLs
VITE_API_URL=http://${SERVER_IP}:4000/api/v1
CORS_ORIGIN=http://${SERVER_IP}:3000

# Email (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
EMAIL_FROM=noreply@zipparts.com

# OAuth (Optional)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=

# Stripe (Optional)
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
EOF

echo "✅ .env file created!"
echo ""
echo "📋 Generated credentials:"
echo "Database Password: ${DB_PASSWORD}"
echo "JWT Secret: ${JWT_SECRET}"
echo "JWT Refresh Secret: ${JWT_REFRESH_SECRET}"
echo ""
echo "⚠️  IMPORTANT: Save these credentials securely!"
echo ""
echo "✅ Next steps:"
echo "1. Review: cat .env"
echo "2. Copy Prisma schema: cp -r packages/shared-types/prisma backend/prisma"
echo "3. Start services: docker compose up -d"
echo "4. Run migrations: docker compose exec backend npx prisma migrate deploy"
