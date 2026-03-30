#!/bin/bash

# Generate JWT Secrets
# Usage: bash generate-secrets.sh

echo "🔐 Generating JWT Secrets..."
echo ""

# Generate secrets
JWT_SECRET=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-32)
JWT_REFRESH_SECRET=$(openssl rand -base64 32 | tr -d "=+/" | cut -c1-32)

echo "✅ Generated Secrets:"
echo ""
echo "JWT_SECRET=${JWT_SECRET}"
echo "JWT_REFRESH_SECRET=${JWT_REFRESH_SECRET}"
echo ""
echo "📋 Copy these into your .env file:"
echo ""
echo "JWT_SECRET=${JWT_SECRET}"
echo "JWT_REFRESH_SECRET=${JWT_REFRESH_SECRET}"
echo ""
echo "⚠️  IMPORTANT: Save these securely - you'll need them for .env file!"
