# ZipParts - Parts Finder Portal

A scalable SaaS platform connecting wreckers, parts shops, mechanics, repair shops, and private individuals for vehicle parts requests and responses.

## 🏗️ Repository Structure

```
ZipParts/
├── backend/              # Node.js + Express + TypeScript API
├── frontend/             # React + Vite + TypeScript application
├── packages/
│   └── shared-types/     # Shared TypeScript types
├── docker/               # Docker infrastructure and scripts
└── docker-compose.yml    # Docker Compose configuration
```

## 🚀 Quick Start

### Prerequisites

- Docker Desktop (or Docker Engine + Docker Compose)
- Node.js 18+ (for local development)

### 1. Clone Repository

```bash
git clone <repository-url>
cd ZipParts
```

### 2. Setup Environment

```bash
cp .env.example .env
# Edit .env with your configuration
```

### 3. Start Services

```bash
docker compose up
```

### 4. Run Migrations

```bash
docker compose exec backend npx prisma migrate deploy
```

### 5. Access Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:4000/api/v1
- **Nginx Proxy**: http://localhost

## 📚 Documentation

- [Architecture](./ARCHITECTURE.md) - System architecture overview
- [API Design](./API_DESIGN.md) - Complete API specification
- [Database Design](./DATABASE_DESIGN.md) - Database schema and design
- [Docker Setup](./DOCKER_SETUP.md) - Docker infrastructure guide
- [Repository Structure](./REPO_STRUCTURE.md) - Detailed structure guide
- [Backend Implementation](./BACKEND_IMPLEMENTATION.md) - Backend details
- [Frontend Implementation](./FRONTEND_IMPLEMENTATION.md) - Frontend details

## 🛠️ Development

### Backend Development

```bash
cd backend
npm install
npm run dev
```

### Frontend Development

```bash
cd frontend
npm install
npm run dev
```

### Docker Development Mode

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up
```

## 📦 Tech Stack

### Backend
- Node.js + Express
- TypeScript
- Prisma ORM
- PostgreSQL
- Redis
- JWT Authentication
- OAuth (Google, Facebook)

### Frontend
- React 18
- TypeScript
- Vite
- TailwindCSS
- React Router
- React Query
- Zustand

### Infrastructure
- Docker
- Docker Compose
- Nginx
- PostgreSQL
- Redis

## 🔐 Features

- ✅ User authentication (JWT, OAuth)
- ✅ Multiple account types
- ✅ Parts request system
- ✅ Supplier response system
- ✅ Real-time chat
- ✅ Notifications
- ✅ Billing and subscriptions
- ✅ Request expiration (60 days)

## 📝 License

[Your License Here]

## 👥 Contributing

[Contributing Guidelines]

---

**Built with ❤️ for the automotive parts industry**
