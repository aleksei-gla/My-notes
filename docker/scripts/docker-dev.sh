#!/bin/bash

# Development Docker Compose Override
# This script starts services with development configurations

set -e

echo "🔧 Starting ZipParts in development mode..."

# Use docker-compose.dev.yml if it exists, otherwise use default
if [ -f docker-compose.dev.yml ]; then
    docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
else
    docker compose up --build
fi
