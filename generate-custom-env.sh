#!/bin/bash

# Custom .env File Generator
# Usage: ./generate-custom-env.sh

echo "🎯 ZipParts Custom .env Generator"
echo "=================================="
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Get server details
read -p "Enter Server IP Address: " SERVER_IP
read -p "Enter Domain Name (or press Enter to skip): " DOMAIN_NAME
read -p "Enter Email for Notifications (or press Enter to skip): " EMAIL_ADDRESS

# Generate random passwords
DB_PASSWORD=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-25)
JWT_SECRET=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-32)
JWT_REFRESH_SECRET=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-32)

# Use domain or IP
if [ -z "$DOMAIN_NAME" ]; then
    API_URL="http://${SERVER_IP}:4000/api/v1"
    CORS_ORIGIN="http://${SERVER_IP}:3000"
    FRONTEND_URL="http://${SERVER_IP}:3000"
else
    API_URL="https://api.${DOMAIN_NAME}/api/v1"
    CORS_ORIGIN="https://${DOMAIN_NAME}"
    FRONTEND_URL="https://${DOMAIN_NAME}"
fi

# Create .env file
cat > .env << EOF
# ============================================================================
# ZipParts Environment Configuration
# Generated: $(date)
# Server IP: ${SERVER_IP}
# Domain: ${DOMAIN_NAME:-Not set}
# ============================================================================

# Server Configuration
NODE_ENV=production

# ============================================================================
# Database Configuration
# ============================================================================
POSTGRES_USER=zipparts
POSTGRES_PASSWORD=${DB_PASSWORD}
POSTGRES_DB=zipparts_db
POSTGRES_PORT=5432
DATABASE_URL=postgresql://zipparts:${DB_PASSWORD}@postgres:5432/zipparts_db?schema=public

# ============================================================================
# Redis Configuration
# ============================================================================
REDIS_URL=redis://redis:6379
REDIS_PORT=6379

# ============================================================================
# Application Ports
# ============================================================================
PORT=4000
BACKEND_PORT=4000
FRONTEND_PORT=3000
NGINX_PORT=80

# ============================================================================
# JWT Authentication
# ============================================================================
JWT_SECRET=${JWT_SECRET}
JWT_REFRESH_SECRET=${JWT_REFRESH_SECRET}
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# ============================================================================
# API URLs
# ============================================================================
VITE_API_URL=${API_URL}
CORS_ORIGIN=${CORS_ORIGIN}

# ============================================================================
# Email Configuration
# ============================================================================
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=${EMAIL_ADDRESS:-}
SMTP_PASSWORD=
EMAIL_FROM=noreply@zipparts.com

# ============================================================================
# OAuth Configuration (Optional)
# ============================================================================
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=

# ============================================================================
# Payment Configuration (Optional)
# ============================================================================
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=

# ============================================================================
# Rate Limiting
# ============================================================================
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
EOF

echo ""
echo -e "${GREEN}✅ Custom .env file created!${NC}"
echo ""
echo -e "${YELLOW}📋 Generated Credentials:${NC}"
echo "Database Password: ${DB_PASSWORD}"
echo "JWT Secret: ${JWT_SECRET}"
echo "JWT Refresh Secret: ${JWT_REFRESH_SECRET}"
echo ""
echo -e "${BLUE}⚠️  IMPORTANT: Save these credentials securely!${NC}"
echo ""
echo -e "${GREEN}Next steps:${NC}"
echo "1. Review .env file: cat .env"
echo "2. Upload to server: scp .env root@${SERVER_IP}:/home/app/ZipParts/"
echo "3. Or copy contents and paste on server"
echo ""
