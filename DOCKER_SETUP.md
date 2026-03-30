# ZipParts - Docker Infrastructure Setup

Complete Docker setup for running ZipParts locally with `docker compose up`.

## 🐳 Services

- **Frontend** - React application (Port 3000)
- **Backend** - Node.js API (Port 4000)
- **PostgreSQL** - Database (Port 5432)
- **Redis** - Cache and queues (Port 6379)
- **Nginx** - Reverse proxy (Port 80)

## 🚀 Quick Start

### 1. Prerequisites

- Docker Desktop (or Docker Engine + Docker Compose)
- Git

### 2. Setup Environment

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your configuration
nano .env
```

### 3. Start Services

```bash
# Using setup script (recommended)
./infrastructure/scripts/docker-setup.sh

# Or manually
docker compose up -d
```

### 4. Run Migrations

```bash
./infrastructure/scripts/migrate.sh
```

### 5. Access Services

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000
- **Nginx Proxy**: http://localhost
- **PostgreSQL**: localhost:5432
- **Redis**: localhost:6379

## 📁 Docker Files Structure

```
.
├── docker-compose.yml          # Main compose file
├── docker-compose.dev.yml      # Development override
├── .env.example                # Environment template
├── packages/
│   ├── frontend/
│   │   ├── Dockerfile          # Production frontend image
│   │   ├── Dockerfile.dev     # Development frontend image
│   │   ├── nginx.conf         # Frontend nginx config
│   │   └── .dockerignore
│   └── api-gateway/
│       ├── Dockerfile         # Production backend image
│       ├── Dockerfile.dev     # Development backend image
│       └── .dockerignore
└── infrastructure/
    ├── nginx/
    │   └── nginx.conf         # Main nginx config
    ├── docker/
    │   ├── postgres/
    │   │   └── init.sql      # Database initialization
    │   └── redis/
    │       └── redis.conf    # Redis configuration
    └── scripts/
        ├── docker-setup.sh   # Setup script
        ├── docker-dev.sh     # Development mode
        ├── migrate.sh        # Run migrations
        ├── seed.sh           # Seed database
        ├── reset-db.sh       # Reset database
        └── logs.sh           # View logs
```

## 🔧 Development Mode

For development with hot reload:

```bash
# Start in development mode
docker compose -f docker-compose.yml -f docker-compose.dev.yml up

# Or use the script
./infrastructure/scripts/docker-dev.sh
```

## 📊 Database Management

### Run Migrations

```bash
./infrastructure/scripts/migrate.sh

# Or manually
docker compose exec backend npx prisma migrate deploy
```

### Access Database

```bash
# PostgreSQL CLI
docker compose exec postgres psql -U zipparts -d zipparts_db

# Prisma Studio
docker compose exec backend npx prisma studio
```

### Reset Database

```bash
./infrastructure/scripts/reset-db.sh
```

## 🔍 Viewing Logs

```bash
# All services
./infrastructure/scripts/logs.sh

# Specific service
./infrastructure/scripts/logs.sh backend
./infrastructure/scripts/logs.sh frontend

# Or use docker compose directly
docker compose logs -f backend
docker compose logs -f frontend
```

## 🛠️ Useful Commands

### Start/Stop Services

```bash
# Start all services
docker compose up -d

# Stop all services
docker compose down

# Stop and remove volumes
docker compose down -v

# Restart a service
docker compose restart backend
docker compose restart frontend
```

### Execute Commands in Containers

```bash
# Backend shell
docker compose exec backend sh

# Run Prisma commands
docker compose exec backend npx prisma migrate dev
docker compose exec backend npx prisma generate
docker compose exec backend npx prisma studio

# Frontend shell
docker compose exec frontend sh

# Install new npm package (backend)
docker compose exec backend npm install <package>

# Install new npm package (frontend)
docker compose exec frontend npm install <package>
```

### Build Images

```bash
# Build all images
docker compose build

# Build specific service
docker compose build backend
docker compose build frontend

# Build without cache
docker compose build --no-cache
```

## 🔐 Environment Variables

Key environment variables in `.env`:

```bash
# Database
POSTGRES_USER=zipparts
POSTGRES_PASSWORD=zipparts_password
POSTGRES_DB=zipparts_db

# Backend
JWT_SECRET=your_secret_key
JWT_REFRESH_SECRET=your_refresh_secret

# Frontend
VITE_API_URL=http://localhost:4000/api/v1

# Email (for notifications)
SMTP_HOST=smtp.gmail.com
SMTP_USER=your_email@gmail.com
SMTP_PASSWORD=your_password
```

## 🏥 Health Checks

All services include health checks:

```bash
# Check service status
docker compose ps

# Check health
curl http://localhost:4000/health  # Backend
curl http://localhost:3000/health  # Frontend
curl http://localhost/health        # Nginx
```

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Change ports in .env
FRONTEND_PORT=3001
BACKEND_PORT=4001
```

### Database Connection Issues

```bash
# Check if postgres is running
docker compose ps postgres

# Check logs
docker compose logs postgres

# Restart postgres
docker compose restart postgres
```

### Container Won't Start

```bash
# View logs
docker compose logs <service-name>

# Rebuild image
docker compose build --no-cache <service-name>

# Remove and recreate
docker compose rm -f <service-name>
docker compose up -d <service-name>
```

### Permission Issues

```bash
# Fix file permissions
sudo chown -R $USER:$USER .

# Fix script permissions
chmod +x infrastructure/scripts/*.sh
```

## 📦 Volumes

Docker volumes persist data:

- `postgres_data` - Database data
- `redis_data` - Redis data

To remove volumes:

```bash
docker compose down -v
```

## 🔄 Updates

### Update Code

```bash
# Pull latest code
git pull

# Rebuild and restart
docker compose build
docker compose up -d
```

### Update Dependencies

```bash
# Backend
docker compose exec backend npm update
docker compose restart backend

# Frontend
docker compose exec frontend npm update
docker compose restart frontend
```

## 🚢 Production Deployment

For production:

1. Update `.env` with production values
2. Set `NODE_ENV=production`
3. Use production Dockerfiles
4. Configure proper secrets
5. Set up SSL/TLS certificates
6. Configure firewall rules

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Prisma Documentation](https://www.prisma.io/docs)

---

**Happy coding! 🚀**
