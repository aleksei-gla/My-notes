# ZipParts - System Architecture Documentation

## 1. System Architecture Overview

### 1.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Web App    │  │  Mobile App  │  │  Admin Panel │          │
│  │  (React)     │  │  (Future)    │  │  (React)     │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
└─────────┼──────────────────┼──────────────────┼─────────────────┘
          │                  │                  │
          └──────────────────┼──────────────────┘
                             │
┌────────────────────────────┼─────────────────────────────────────┐
│                    API GATEWAY LAYER                             │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              API Gateway (Express + Rate Limiting)        │  │
│  │  - Request Routing                                        │  │
│  │  - Authentication Middleware                               │  │
│  │  - Rate Limiting                                          │  │
│  │  - Request Validation                                     │  │
│  │  - CORS Handling                                          │  │
│  └───────────────────────┬──────────────────────────────────┘  │
└──────────────────────────┼──────────────────────────────────────┘
                           │
┌──────────────────────────┼───────────────────────────────────────┐
│                    MICROSERVICES LAYER                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │   Auth       │  │   Users      │  │   Parts      │          │
│  │   Service    │  │   Service    │  │   Service    │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
│         │                 │                  │                   │
│  ┌──────┴───────┐  ┌──────┴───────┐  ┌──────┴───────┐          │
│  │   Billing    │  │   Chat       │  │ Notification │          │
│  │   Service    │  │   Service    │  │   Service    │          │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘          │
└─────────┼──────────────────┼──────────────────┼─────────────────┘
          │                  │                  │
┌─────────┼──────────────────┼──────────────────┼─────────────────┐
│                    DATA LAYER                                    │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐          │
│  │  PostgreSQL  │  │    Redis     │  │   S3/MinIO   │          │
│  │  (Primary DB)│  │  (Cache/Queue)│  │  (Files)     │          │
│  └──────────────┘  └──────────────┘  └──────────────┘          │
└─────────────────────────────────────────────────────────────────┘
```

### 1.2 Component Responsibilities

#### API Gateway
- Single entry point for all client requests
- Authentication/Authorization validation
- Request routing to appropriate microservices
- Rate limiting and DDoS protection
- Request/Response transformation
- API versioning

#### Auth Service
- User authentication (JWT, OAuth)
- Token generation and validation
- Password management
- Email verification
- Session management

#### Users Service
- User profile management
- Account type management (wreckers, parts shops, mechanics, repair shops, individuals)
- User preferences and settings
- User search and discovery

#### Parts Service
- Parts request creation and management
- Request expiration (60 days)
- Parts matching and search
- Supplier response management
- Request status tracking

#### Billing Service
- Subscription plan management
- Payment processing
- Invoice generation
- Usage tracking
- Billing history

#### Chat Service
- Real-time messaging between users
- Message history
- File attachments
- Read receipts
- Typing indicators

#### Notification Service
- Email notifications
- In-app notifications
- Push notifications (future)
- Notification preferences
- Notification history

### 1.3 Data Flow

#### User Registration Flow
```
Client → API Gateway → Auth Service → Users Service → PostgreSQL
                                    ↓
                              Email Service → SMTP
```

#### Parts Request Flow
```
Client → API Gateway → Parts Service → PostgreSQL
                      ↓
              Notification Service → Users Service → Email/In-App
```

#### Chat Flow
```
Client → API Gateway → Chat Service → Redis (Pub/Sub) → WebSocket
                      ↓
              PostgreSQL (Message Persistence)
```

#### Billing Flow
```
Client → API Gateway → Billing Service → Payment Gateway
                      ↓
              Users Service (Update Subscription Status)
```

## 2. Service Boundaries

### 2.1 Service Independence
Each microservice:
- Has its own database schema (within shared PostgreSQL)
- Can be deployed independently
- Has its own API endpoints
- Maintains its own business logic
- Communicates via REST APIs or message queues

### 2.2 Service Communication Patterns

#### Synchronous Communication (REST)
- Used for: Real-time requests, immediate responses
- Examples: User lookup, parts request creation

#### Asynchronous Communication (Message Queue)
- Used for: Background jobs, event-driven operations
- Examples: Email sending, notification processing

### 2.3 Database Strategy
- **Shared Database**: PostgreSQL with schema separation per service
- **Service Schemas**: Each service has its own schema namespace
- **Cross-Service Queries**: Avoided; use API calls instead
- **Caching**: Redis for frequently accessed data

## 3. Security Architecture

### 3.1 Authentication Flow
```
1. User Login → Auth Service
2. Auth Service validates credentials
3. JWT token generated (ES256)
4. Token returned to client
5. Client includes token in Authorization header
6. API Gateway validates token
7. Request forwarded to appropriate service
```

### 3.2 Authorization
- Role-Based Access Control (RBAC)
- Account type-based permissions
- Resource-level permissions
- JWT claims include user role and permissions

### 3.3 Security Layers
1. **Transport Layer**: HTTPS/TLS
2. **API Gateway**: Rate limiting, request validation
3. **Service Layer**: Input validation, SQL injection prevention
4. **Database Layer**: Parameterized queries, connection pooling
5. **Application Layer**: CORS, CSRF protection

## 4. Scalability Considerations

### 4.1 Horizontal Scaling
- Stateless services enable horizontal scaling
- Load balancer distributes requests
- Database connection pooling
- Redis for session storage

### 4.2 Caching Strategy
- Redis for frequently accessed data
- API response caching
- Database query result caching
- CDN for static assets

### 4.3 Database Optimization
- Indexed queries
- Read replicas for read-heavy operations
- Connection pooling
- Query optimization

## 5. Deployment Architecture

### 5.1 Container Strategy
- Each service in its own Docker container
- Docker Compose for local development
- Kubernetes-ready for production (future)

### 5.2 Environment Configuration
- Development: Docker Compose
- Staging: Docker Swarm or Kubernetes
- Production: Kubernetes with auto-scaling

## 6. Monitoring & Observability

### 6.1 Logging
- Centralized logging (ELK stack or similar)
- Structured logging (JSON format)
- Log levels: ERROR, WARN, INFO, DEBUG

### 6.2 Metrics
- Request/Response times
- Error rates
- Service health checks
- Database query performance

### 6.3 Tracing
- Distributed tracing for request flow
- Service dependency mapping
- Performance bottleneck identification
