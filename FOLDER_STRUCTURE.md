# ZipParts - Folder Structure

## Monorepo Structure

```
zipparts/
├── README.md
├── ARCHITECTURE.md
├── API_DESIGN.md
├── DATA_FLOW.md
├── FOLDER_STRUCTURE.md
├── docker-compose.yml
├── .env.example
├── .gitignore
│
├── packages/
│   ├── shared/                          # Shared utilities and types
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── src/
│   │   │   ├── types/
│   │   │   │   ├── user.ts
│   │   │   │   ├── parts.ts
│   │   │   │   ├── billing.ts
│   │   │   │   ├── chat.ts
│   │   │   │   └── notification.ts
│   │   │   ├── utils/
│   │   │   │   ├── validation.ts
│   │   │   │   ├── errors.ts
│   │   │   │   └── constants.ts
│   │   │   ├── middleware/
│   │   │   │   ├── auth.ts
│   │   │   │   └── validation.ts
│   │   │   └── index.ts
│   │   └── dist/
│   │
│   ├── api-gateway/                     # API Gateway Service
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── app.ts
│   │   │   ├── config/
│   │   │   │   ├── index.ts
│   │   │   │   └── routes.ts
│   │   │   ├── middleware/
│   │   │   │   ├── auth.ts
│   │   │   │   ├── rateLimit.ts
│   │   │   │   ├── errorHandler.ts
│   │   │   │   └── cors.ts
│   │   │   ├── routes/
│   │   │   │   ├── auth.ts
│   │   │   │   ├── users.ts
│   │   │   │   ├── parts.ts
│   │   │   │   ├── billing.ts
│   │   │   │   ├── chat.ts
│   │   │   │   └── notifications.ts
│   │   │   └── services/
│   │   │       └── serviceClient.ts
│   │   └── dist/
│   │
│   ├── auth-service/                    # Authentication Service
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── app.ts
│   │   │   ├── config/
│   │   │   │   └── index.ts
│   │   │   ├── controllers/
│   │   │   │   ├── auth.controller.ts
│   │   │   │   └── oauth.controller.ts
│   │   │   ├── services/
│   │   │   │   ├── auth.service.ts
│   │   │   │   ├── jwt.service.ts
│   │   │   │   ├── oauth.service.ts
│   │   │   │   └── email.service.ts
│   │   │   ├── middleware/
│   │   │   │   ├── validation.ts
│   │   │   │   └── errorHandler.ts
│   │   │   ├── routes/
│   │   │   │   └── auth.routes.ts
│   │   │   ├── models/
│   │   │   │   └── user.model.ts
│   │   │   └── utils/
│   │   │       ├── password.ts
│   │   │       └── tokens.ts
│   │   └── dist/
│   │
│   ├── users-service/                   # Users Service
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── app.ts
│   │   │   ├── config/
│   │   │   │   └── index.ts
│   │   │   ├── controllers/
│   │   │   │   └── user.controller.ts
│   │   │   ├── services/
│   │   │   │   └── user.service.ts
│   │   │   ├── middleware/
│   │   │   │   ├── auth.ts
│   │   │   │   ├── validation.ts
│   │   │   │   └── errorHandler.ts
│   │   │   ├── routes/
│   │   │   │   └── user.routes.ts
│   │   │   └── models/
│   │   │       └── user.model.ts
│   │   └── dist/
│   │
│   ├── parts-service/                   # Parts Request Service
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── app.ts
│   │   │   ├── config/
│   │   │   │   └── index.ts
│   │   │   ├── controllers/
│   │   │   │   └── parts.controller.ts
│   │   │   ├── services/
│   │   │   │   ├── parts.service.ts
│   │   │   │   └── expiration.service.ts
│   │   │   ├── middleware/
│   │   │   │   ├── auth.ts
│   │   │   │   ├── validation.ts
│   │   │   │   └── errorHandler.ts
│   │   │   ├── routes/
│   │   │   │   └── parts.routes.ts
│   │   │   ├── models/
│   │   │   │   ├── request.model.ts
│   │   │   │   └── response.model.ts
│   │   │   └── jobs/
│   │   │       └── expiration.job.ts
│   │   └── dist/
│   │
│   ├── billing-service/                 # Billing Service
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── app.ts
│   │   │   ├── config/
│   │   │   │   └── index.ts
│   │   │   ├── controllers/
│   │   │   │   └── billing.controller.ts
│   │   │   ├── services/
│   │   │   │   ├── billing.service.ts
│   │   │   │   ├── subscription.service.ts
│   │   │   │   └── payment.service.ts
│   │   │   ├── middleware/
│   │   │   │   ├── auth.ts
│   │   │   │   ├── validation.ts
│   │   │   │   └── errorHandler.ts
│   │   │   ├── routes/
│   │   │   │   └── billing.routes.ts
│   │   │   └── models/
│   │   │       ├── subscription.model.ts
│   │   │       └── invoice.model.ts
│   │   └── dist/
│   │
│   ├── chat-service/                     # Chat Service
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── app.ts
│   │   │   ├── config/
│   │   │   │   └── index.ts
│   │   │   ├── controllers/
│   │   │   │   └── chat.controller.ts
│   │   │   ├── services/
│   │   │   │   ├── chat.service.ts
│   │   │   │   └── websocket.service.ts
│   │   │   ├── middleware/
│   │   │   │   ├── auth.ts
│   │   │   │   ├── validation.ts
│   │   │   │   └── errorHandler.ts
│   │   │   ├── routes/
│   │   │   │   └── chat.routes.ts
│   │   │   ├── models/
│   │   │   │   ├── conversation.model.ts
│   │   │   │   └── message.model.ts
│   │   │   └── socket/
│   │   │       └── handlers.ts
│   │   └── dist/
│   │
│   ├── notification-service/             # Notification Service
│   │   ├── package.json
│   │   ├── tsconfig.json
│   │   ├── Dockerfile
│   │   ├── prisma/
│   │   │   ├── schema.prisma
│   │   │   └── migrations/
│   │   ├── src/
│   │   │   ├── index.ts
│   │   │   ├── app.ts
│   │   │   ├── config/
│   │   │   │   └── index.ts
│   │   │   ├── controllers/
│   │   │   │   └── notification.controller.ts
│   │   │   ├── services/
│   │   │   │   ├── notification.service.ts
│   │   │   │   ├── email.service.ts
│   │   │   │   └── push.service.ts
│   │   │   ├── middleware/
│   │   │   │   ├── auth.ts
│   │   │   │   ├── validation.ts
│   │   │   │   └── errorHandler.ts
│   │   │   ├── routes/
│   │   │   │   └── notification.routes.ts
│   │   │   ├── models/
│   │   │   │   └── notification.model.ts
│   │   │   └── workers/
│   │   │       └── email.worker.ts
│   │   └── dist/
│   │
│   └── frontend/                         # React Frontend Application
│       ├── package.json
│       ├── vite.config.ts
│       ├── tsconfig.json
│       ├── tailwind.config.js
│       ├── postcss.config.js
│       ├── index.html
│       ├── Dockerfile
│       ├── public/
│       │   └── favicon.ico
│       ├── src/
│       │   ├── main.tsx
│       │   ├── App.tsx
│       │   ├── index.css
│       │   ├── config/
│       │   │   └── api.ts
│       │   ├── components/
│       │   │   ├── common/
│       │   │   │   ├── Button.tsx
│       │   │   │   ├── Input.tsx
│       │   │   │   ├── Modal.tsx
│       │   │   │   └── Loading.tsx
│       │   │   ├── layout/
│       │   │   │   ├── Header.tsx
│       │   │   │   ├── Footer.tsx
│       │   │   │   └── Sidebar.tsx
│       │   │   └── features/
│       │   │       ├── auth/
│       │   │       │   ├── Login.tsx
│       │   │       │   ├── Register.tsx
│       │   │       │   └── OAuthButton.tsx
│       │   │       ├── parts/
│       │   │       │   ├── PartsRequestForm.tsx
│       │   │       │   ├── PartsRequestList.tsx
│       │   │       │   └── PartsRequestDetail.tsx
│       │   │       ├── chat/
│       │   │       │   ├── ChatList.tsx
│       │   │       │   ├── ChatWindow.tsx
│       │   │       │   └── MessageBubble.tsx
│       │   │       └── billing/
│       │   │           ├── SubscriptionPlans.tsx
│       │   │           └── BillingHistory.tsx
│       │   ├── pages/
│       │   │   ├── Home.tsx
│       │   │   ├── Dashboard.tsx
│       │   │   ├── Login.tsx
│       │   │   ├── Register.tsx
│       │   │   ├── PartsRequest.tsx
│       │   │   ├── Chat.tsx
│       │   │   └── Settings.tsx
│       │   ├── hooks/
│       │   │   ├── useAuth.ts
│       │   │   ├── useParts.ts
│       │   │   ├── useChat.ts
│       │   │   └── useNotifications.ts
│       │   ├── services/
│       │   │   ├── api.ts
│       │   │   ├── auth.service.ts
│       │   │   ├── parts.service.ts
│       │   │   ├── chat.service.ts
│       │   │   └── billing.service.ts
│       │   ├── store/
│       │   │   ├── auth.store.ts
│       │   │   ├── parts.store.ts
│       │   │   └── chat.store.ts
│       │   ├── utils/
│       │   │   ├── validation.ts
│       │   │   ├── formatters.ts
│       │   │   └── constants.ts
│       │   └── types/
│       │       ├── user.ts
│       │       ├── parts.ts
│       │       └── chat.ts
│       └── dist/
│
├── infrastructure/                       # Infrastructure as Code
│   ├── docker/
│   │   ├── postgres/
│   │   │   └── init.sql
│   │   └── redis/
│   │       └── redis.conf
│   ├── scripts/
│   │   ├── setup.sh
│   │   ├── migrate.sh
│   │   └── seed.sh
│   └── nginx/
│       └── nginx.conf
│
└── docs/                                 # Additional Documentation
    ├── DEPLOYMENT.md
    ├── DEVELOPMENT.md
    └── SECURITY.md
```

## Service Boundaries

### API Gateway
- **Port**: 3000
- **Responsibilities**: Routing, authentication, rate limiting, CORS
- **Dependencies**: All microservices

### Auth Service
- **Port**: 3001
- **Responsibilities**: Authentication, JWT generation, OAuth, email verification
- **Dependencies**: PostgreSQL, Redis, Users Service (for profile creation)

### Users Service
- **Port**: 3002
- **Responsibilities**: User profiles, account management, user search
- **Dependencies**: PostgreSQL, Redis (caching)

### Parts Service
- **Port**: 3003
- **Responsibilities**: Parts requests, responses, expiration management
- **Dependencies**: PostgreSQL, Redis, Notification Service

### Billing Service
- **Port**: 3004
- **Responsibilities**: Subscriptions, payments, invoices
- **Dependencies**: PostgreSQL, Payment Gateway (Stripe), Users Service

### Chat Service
- **Port**: 3005
- **Responsibilities**: Messaging, real-time communication
- **Dependencies**: PostgreSQL, Redis (Pub/Sub), WebSocket

### Notification Service
- **Port**: 3006
- **Responsibilities**: Email, in-app notifications, push notifications
- **Dependencies**: PostgreSQL, Redis, SMTP, Users Service

### Frontend
- **Port**: 5173 (dev), 80 (prod)
- **Responsibilities**: User interface, client-side logic
- **Dependencies**: API Gateway

## Database Schema Organization

Each service has its own schema in PostgreSQL:

- `auth_schema` - Authentication related tables
- `users_schema` - User profiles and account data
- `parts_schema` - Parts requests and responses
- `billing_schema` - Subscriptions and invoices
- `chat_schema` - Conversations and messages
- `notification_schema` - Notifications and preferences

## Shared Package

The `shared` package contains:
- TypeScript types/interfaces shared across services
- Common utilities (validation, error handling)
- Middleware functions
- Constants

This ensures type safety and code reuse across microservices.
