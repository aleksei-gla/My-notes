# ZipParts API Gateway - Backend API

Complete backend API implementation following clean architecture principles.

## 🏗️ Architecture

```
src/
├── controllers/     # Request handlers
├── services/        # Business logic
├── repositories/    # Data access layer
├── middleware/      # Express middleware
├── routes/          # API routes
├── auth/            # Authentication utilities
├── utils/           # Helper functions
├── types/           # TypeScript types
├── config/          # Configuration
└── errors/          # Error classes
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

### 3. Set Up Database

```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate
```

### 4. Start Development Server

```bash
npm run dev
```

Server will run on `http://localhost:3000`

## 📚 API Endpoints

### Authentication (`/api/v1/auth`)

- `POST /register` - Register new user
- `POST /login` - Login user
- `GET /verify-email` - Verify email address
- `POST /refresh-token` - Refresh access token
- `POST /oauth/:provider` - OAuth login (google/facebook)

### Users (`/api/v1/users`)

- `GET /me` - Get current user profile
- `POST /profile/personal` - Create personal profile
- `POST /profile/company` - Create company profile
- `PUT /profile/personal` - Update personal profile
- `PUT /profile/company` - Update company profile

### Parts Requests (`/api/v1/parts`)

- `POST /requests` - Create part request
- `GET /requests` - List part requests
- `GET /requests/:id` - Get part request details
- `POST /requests/expire` - Expire old requests (admin)

### Supplier Responses (`/api/v1/supplier`)

- `POST /responses` - Create supplier response
- `POST /responses/availability` - Respond with availability
- `POST /responses/price` - Submit price
- `GET /responses/:id` - Get response details
- `GET /responses/request/:requestId` - Get responses for request
- `GET /responses` - Get my responses

### Billing (`/api/v1/billing`)

- `GET /plans` - Get subscription plans
- `POST /subscribe` - Create subscription
- `GET /subscription` - Get current subscription
- `POST /subscription/cancel` - Cancel subscription
- `POST /license-keys` - Create license key
- `GET /license-keys` - Get license keys
- `POST /license-keys/validate` - Validate license key
- `POST /payments` - Create payment
- `GET /payments` - Get payment history

### Notifications (`/api/v1/notifications`)

- `GET /` - Get notifications
- `GET /:id` - Get notification
- `PUT /:id/read` - Mark as read
- `PUT /read-all` - Mark all as read
- `GET /unread/count` - Get unread count

## 🔒 Security Features

- **JWT Authentication** - Access and refresh tokens
- **Rate Limiting** - API and auth rate limiting
- **Input Validation** - Express-validator
- **Input Sanitization** - XSS protection
- **Role-Based Access Control** - Account type based permissions
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing

## 🧪 Testing

```bash
npm test
```

## 📦 Build

```bash
npm run build
```

## 🐳 Docker

```bash
docker build -t zipparts-api .
docker run -p 3000:3000 zipparts-api
```

## 📝 Code Structure

### Clean Architecture Layers

1. **Controllers** - Handle HTTP requests/responses
2. **Services** - Business logic and orchestration
3. **Repositories** - Data access and Prisma queries
4. **Middleware** - Request processing (auth, validation, etc.)
5. **Routes** - Route definitions and validation

### Example Flow

```
Request → Route → Middleware → Controller → Service → Repository → Database
                                                      ↓
Response ← Route ← Middleware ← Controller ← Service ← Repository
```

## 🔧 Configuration

All configuration is in `src/config/index.ts` and loaded from environment variables.

## 📖 Documentation

- See main project README for architecture overview
- API documentation: See `API_DESIGN.md` in root
- Database schema: See `packages/shared/prisma/schema.prisma`

## 🐛 Troubleshooting

### Database Connection Issues

```bash
# Check database is running
docker-compose ps postgres

# Test connection
npm run prisma:studio
```

### Port Already in Use

Change port in `.env`:
```
PORT=3001
```

## 📄 License

[Your License]
