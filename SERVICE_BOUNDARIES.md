# ZipParts - Service Boundaries Documentation

## Overview

This document defines the boundaries, responsibilities, and communication patterns for each microservice in the ZipParts platform.

---

## 1. API Gateway Service

### Boundaries
- **Port**: 3000
- **Technology**: Express.js + TypeScript
- **Database**: None (stateless)

### Responsibilities
- ✅ Request routing to appropriate microservices
- ✅ JWT token validation
- ✅ Rate limiting (per IP, per user)
- ✅ CORS handling
- ✅ Request/Response transformation
- ✅ API versioning
- ✅ Error handling and standardization

### Dependencies
- Auth Service (for token validation)
- All other microservices (for routing)

### Communication Pattern
- **Synchronous**: REST API calls to microservices
- **Caching**: Redis for rate limiting data

### Data Ownership
- No persistent data storage
- Session data in Redis (temporary)

---

## 2. Auth Service

### Boundaries
- **Port**: 3001
- **Technology**: Express.js + TypeScript + Prisma
- **Database Schema**: `auth_schema`

### Responsibilities
- ✅ User registration
- ✅ User authentication (email/password)
- ✅ OAuth integration (Google, Facebook)
- ✅ JWT token generation (ES256)
- ✅ Token refresh
- ✅ Email verification token generation
- ✅ Password reset
- ✅ Session management

### Dependencies
- PostgreSQL (auth_schema)
- Redis (session storage, token blacklist)
- Users Service (for profile creation after registration)
- Notification Service (for sending verification emails)

### Communication Pattern
- **Synchronous**: REST API calls to Users Service, Notification Service
- **Asynchronous**: Message queue for email notifications (optional)

### Data Ownership
- User credentials (hashed passwords)
- OAuth tokens
- Email verification tokens
- Refresh tokens
- Session data

### Database Tables (auth_schema)
- `users` - User accounts and credentials
- `sessions` - Active sessions
- `refresh_tokens` - Refresh token storage
- `email_verifications` - Email verification tokens
- `password_resets` - Password reset tokens
- `oauth_accounts` - OAuth provider accounts

---

## 3. Users Service

### Boundaries
- **Port**: 3002
- **Technology**: Express.js + TypeScript + Prisma
- **Database Schema**: `users_schema`

### Responsibilities
- ✅ User profile management
- ✅ Account type management
- ✅ User preferences and settings
- ✅ User search and discovery
- ✅ Profile updates
- ✅ Account deletion

### Dependencies
- PostgreSQL (users_schema)
- Redis (caching user profiles)

### Communication Pattern
- **Synchronous**: REST API calls from other services
- **Caching**: Redis for frequently accessed profiles

### Data Ownership
- User profiles
- Account type information
- Business information (for business accounts)
- User preferences
- User settings

### Database Tables (users_schema)
- `profiles` - User profile information
- `business_profiles` - Business-specific information
- `user_preferences` - User preferences and settings
- `user_settings` - User account settings

---

## 4. Parts Service

### Boundaries
- **Port**: 3003
- **Technology**: Express.js + TypeScript + Prisma
- **Database Schema**: `parts_schema`

### Responsibilities
- ✅ Parts request creation
- ✅ Parts request management
- ✅ Supplier response management
- ✅ Request expiration (60 days)
- ✅ Parts search and filtering
- ✅ Request status tracking
- ✅ File uploads (images)

### Dependencies
- PostgreSQL (parts_schema)
- Redis (caching search results)
- MinIO/S3 (file storage)
- Notification Service (for notifying suppliers about new requests)

### Communication Pattern
- **Synchronous**: REST API calls to Notification Service
- **Asynchronous**: Background jobs for expiration

### Data Ownership
- Parts requests
- Supplier responses
- Request status history
- Request attachments

### Database Tables (parts_schema)
- `parts_requests` - Parts request details
- `parts_responses` - Supplier responses to requests
- `request_attachments` - Files/images attached to requests
- `request_status_history` - Status change history

---

## 5. Billing Service

### Boundaries
- **Port**: 3004
- **Technology**: Express.js + TypeScript + Prisma
- **Database Schema**: `billing_schema`

### Responsibilities
- ✅ Subscription plan management
- ✅ Payment processing (Stripe integration)
- ✅ Invoice generation
- ✅ Subscription lifecycle management
- ✅ Usage tracking
- ✅ Billing history
- ✅ Webhook handling (Stripe)

### Dependencies
- PostgreSQL (billing_schema)
- Stripe API (payment processing)
- Users Service (for updating subscription status)

### Communication Pattern
- **Synchronous**: REST API calls to Users Service
- **External**: Stripe API for payments

### Data Ownership
- Subscription plans
- User subscriptions
- Payment transactions
- Invoices
- Usage records

### Database Tables (billing_schema)
- `subscription_plans` - Available subscription plans
- `subscriptions` - User subscriptions
- `payments` - Payment transactions
- `invoices` - Generated invoices
- `usage_records` - Feature usage tracking

---

## 6. Chat Service

### Boundaries
- **Port**: 3005
- **Technology**: Express.js + TypeScript + Prisma + Socket.io
- **Database Schema**: `chat_schema`

### Responsibilities
- ✅ Conversation management
- ✅ Message sending and receiving
- ✅ Real-time messaging (WebSocket)
- ✅ Message history
- ✅ File attachments
- ✅ Read receipts
- ✅ Typing indicators

### Dependencies
- PostgreSQL (chat_schema)
- Redis (Pub/Sub for real-time messaging)
- MinIO/S3 (file attachments)
- Notification Service (for push notifications)

### Communication Pattern
- **Synchronous**: REST API for message history
- **Real-time**: WebSocket for live messaging
- **Asynchronous**: Redis Pub/Sub for message broadcasting

### Data Ownership
- Conversations
- Messages
- Message attachments
- Read receipts
- Typing indicators

### Database Tables (chat_schema)
- `conversations` - Chat conversations
- `messages` - Chat messages
- `message_attachments` - File attachments
- `read_receipts` - Message read status
- `typing_indicators` - Typing status (temporary)

---

## 7. Notification Service

### Boundaries
- **Port**: 3006
- **Technology**: Express.js + TypeScript + Prisma
- **Database Schema**: `notification_schema`

### Responsibilities
- ✅ Email notifications
- ✅ In-app notifications
- ✅ Push notifications (future)
- ✅ Notification preferences management
- ✅ Notification history
- ✅ Notification templates

### Dependencies
- PostgreSQL (notification_schema)
- Redis (notification queue)
- SMTP server (email)
- Users Service (for user information)

### Communication Pattern
- **Synchronous**: REST API calls from other services
- **Asynchronous**: Background workers for email sending
- **External**: SMTP for email delivery

### Data Ownership
- Notifications
- Notification preferences
- Notification templates
- Email delivery logs

### Database Tables (notification_schema)
- `notifications` - Notification records
- `notification_preferences` - User notification preferences
- `notification_templates` - Email/template templates
- `email_logs` - Email delivery logs

---

## Service Communication Rules

### ✅ Allowed Patterns

1. **API Gateway → Microservices**
   - All client requests go through API Gateway
   - API Gateway routes to appropriate microservice

2. **Service → Service (via API)**
   - Services communicate via REST APIs
   - Use service URLs from environment variables
   - Include authentication headers when needed

3. **Service → Shared Resources**
   - All services can access PostgreSQL (their own schema)
   - All services can access Redis
   - Services can access MinIO for file storage

### ❌ Forbidden Patterns

1. **Direct Database Access**
   - Services cannot access other services' database schemas directly
   - Use API calls instead

2. **Circular Dependencies**
   - Avoid service A calling service B, which calls service A
   - Use message queues for circular dependencies

3. **Shared Business Logic**
   - Business logic should not be shared between services
   - Use shared package only for utilities and types

---

## Data Consistency

### Eventual Consistency
- Some operations may have eventual consistency
- Example: User registration → Profile creation → Email notification

### Strong Consistency
- Critical operations require strong consistency
- Example: Payment processing, subscription activation

### Transaction Boundaries
- Each service manages its own transactions
- Cross-service transactions avoided
- Use saga pattern for distributed transactions if needed

---

## Scalability Considerations

### Stateless Services
- All services are stateless (except database)
- Can scale horizontally
- Session data in Redis

### Database Scaling
- Read replicas for read-heavy services
- Connection pooling
- Query optimization

### Caching Strategy
- Redis for frequently accessed data
- Cache invalidation on updates
- TTL-based expiration

---

## Security Boundaries

### Authentication
- Auth Service is the single source of truth for authentication
- Other services validate tokens via API Gateway

### Authorization
- Each service implements its own authorization logic
- Role-based access control (RBAC)
- Resource-level permissions

### Data Isolation
- Each service has its own database schema
- No cross-schema queries
- API-level access control
