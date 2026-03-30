#!/bin/bash

# Quick .env File Creator
# Usage: bash create-env.sh

echo "🔧 Creating .env file from template..."

if [ -f ".env.example" ]; then
    cp .env.example .env
    echo "✅ Created .env file from .env.example"
    echo ""
    echo "📝 Next steps:"
    echo "1. Edit .env file: nano .env"
    echo "2. Replace YOUR_SERVER_IP with your actual server IP"
    echo "3. Change passwords (POSTGRES_PASSWORD, JWT_SECRET, JWT_REFRESH_SECRET)"
    echo ""
    echo "💡 Quick edit command:"
    echo "   nano .env"
else
    echo "❌ .env.example not found!"
    echo "Creating basic .env file..."
    
    cat > .env << 'EOF'
# ZipParts Environment Configuration
NODE_ENV=production

# Database
POSTGRES_USER=zipparts
POSTGRES_PASSWORD=change_this_password_123
POSTGRES_DB=zipparts_db
POSTGRES_PORT=5432
DATABASE_URL=postgresql://zipparts:change_this_password_123@postgres:5432/zipparts_db?schema=public

# Redis
REDIS_URL=redis://redis:6379
REDIS_PORT=6379

# Ports
PORT=4000
BACKEND_PORT=4000
FRONTEND_PORT=3000
NGINX_PORT=80

# JWT (IMPORTANT: Change these!)
JWT_SECRET=change_this_jwt_secret_min_32_characters_long
JWT_REFRESH_SECRET=change_this_refresh_secret_min_32_characters_long
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# API URLs (Replace YOUR_SERVER_IP with your actual IP)
VITE_API_URL=http://YOUR_SERVER_IP:4000/api/v1
CORS_ORIGIN=http://YOUR_SERVER_IP:3000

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

    echo "✅ Created basic .env file"
    echo ""
    echo "⚠️  IMPORTANT: Edit .env and change:"
    echo "   - YOUR_SERVER_IP → your actual server IP"
    echo "   - POSTGRES_PASSWORD → strong password"
    echo "   - JWT_SECRET → random 32+ characters"
    echo "   - JWT_REFRESH_SECRET → random 32+ characters"
fi
