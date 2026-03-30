# ZipParts - Data Flow Documentation

## 1. User Registration Flow

```
┌─────────┐     ┌──────────────┐     ┌─────────────┐     ┌──────────────┐     ┌────────────┐
│ Client  │────▶│ API Gateway  │────▶│ Auth Service│────▶│ Users Service│────▶│ PostgreSQL │
└─────────┘     └──────────────┘     └──────┬───────┘     └──────────────┘     └────────────┘
                                             │
                                             │
                                    ┌────────┴────────┐
                                    │                 │
                           ┌────────▼────────┐ ┌─────▼────────┐
                           │ Notification    │ │ Email Service│
                           │ Service         │ │ (SMTP)       │
                           └─────────────────┘ └──────────────┘
```

**Steps:**
1. Client sends registration request to API Gateway
2. API Gateway validates request format
3. Auth Service validates email uniqueness, creates user account
4. Users Service creates user profile
5. Auth Service generates email verification token
6. Notification Service sends verification email
7. Response returned to client

---

## 2. User Login Flow

```
┌─────────┐     ┌──────────────┐     ┌─────────────┐     ┌────────────┐
│ Client  │────▶│ API Gateway  │────▶│ Auth Service│────▶│ PostgreSQL │
└─────────┘     └──────────────┘     └──────┬───────┘     └────────────┘
                                             │
                                             │
                                    ┌────────┴────────┐
                                    │                 │
                           ┌────────▼────────┐ ┌─────▼────────┐
                           │   JWT Token     │ │   Redis      │
                           │   Generation    │ │ (Session)    │
                           └─────────────────┘ └──────────────┘
```

**Steps:**
1. Client sends login credentials
2. API Gateway routes to Auth Service
3. Auth Service validates credentials against database
4. Auth Service generates JWT token (ES256)
5. Token stored in Redis for session management
6. Token returned to client

---

## 3. Parts Request Creation Flow

```
┌─────────┐     ┌──────────────┐     ┌─────────────┐     ┌────────────┐
│ Client  │────▶│ API Gateway  │────▶│ Parts       │────▶│ PostgreSQL │
└─────────┘     └──────┬───────┘     │ Service    │     └────────────┘
                       │              └──────┬─────┘
                       │                     │
                       │              ┌──────▼──────┐
                       │              │   Redis     │
                       │              │  (Cache)    │
                       │              └─────────────┘
                       │
                       │              ┌─────────────┐
                       │              │ Notification│
                       │              │ Service     │
                       │              └──────┬──────┘
                       │                     │
                       │              ┌──────▼──────┐
                       │              │ Users       │
                       │              │ Service     │
                       │              └──────┬──────┘
                       │                     │
                       │              ┌──────▼──────┐
                       │              │ Email/In-App│
                       │              │ Notification│
                       │              └─────────────┘
```

**Steps:**
1. Client creates parts request
2. API Gateway validates JWT token
3. Parts Service validates request data
4. Parts request saved to PostgreSQL
5. Expiration job scheduled (60 days)
6. Notification Service notifies potential suppliers
7. Response returned to client

---

## 4. Supplier Response Flow

```
┌─────────┐     ┌──────────────┐     ┌─────────────┐     ┌────────────┐
│ Client  │────▶│ API Gateway  │────▶│ Parts       │────▶│ PostgreSQL │
│(Supplier)│    └──────────────┘     │ Service    │     └────────────┘
└─────────┘                          └──────┬──────┘
                                            │
                                    ┌───────┴────────┐
                                    │                │
                           ┌────────▼────────┐ ┌────▼─────────┐
                           │ Notification    │ │ Users        │
                           │ Service         │ │ Service      │
                           └────────┬────────┘ └──────────────┘
                                    │
                           ┌────────▼────────┐
                           │ Requestor       │
                           │ (Email/In-App)  │
                           └─────────────────┘
```

**Steps:**
1. Supplier submits response to parts request
2. API Gateway validates authentication
3. Parts Service validates response data
4. Response saved to database
5. Notification Service notifies requestor
6. Response returned to supplier

---

## 5. Chat Message Flow

```
┌─────────┐     ┌──────────────┐     ┌─────────────┐     ┌────────────┐
│ Client  │────▶│ API Gateway  │────▶│ Chat        │────▶│ PostgreSQL │
└─────────┘     └──────────────┘     │ Service    │     └────────────┘
                                     └──────┬──────┘
                                            │
                                    ┌───────┴────────┐
                                    │                │
                           ┌────────▼────────┐ ┌────▼─────────┐
                           │ Redis Pub/Sub   │ │ Notification │
                           │ (Real-time)     │ │ Service      │
                           └────────┬────────┘ └──────────────┘
                                    │
                           ┌────────▼────────┐
                           │ WebSocket       │
                           │ (Other Client)  │
                           └─────────────────┘
```

**Steps:**
1. Client sends message via REST API
2. Chat Service saves message to PostgreSQL
3. Message published to Redis Pub/Sub
4. WebSocket server broadcasts to recipient
5. Notification Service sends push notification (if enabled)
6. Response returned to sender

---

## 6. Subscription Flow

```
┌─────────┐     ┌──────────────┐     ┌─────────────┐     ┌────────────┐
│ Client  │────▶│ API Gateway  │────▶│ Billing     │────▶│ PostgreSQL │
└─────────┘     └──────────────┘     │ Service    │     └────────────┘
                                     └──────┬──────┘
                                            │
                                    ┌───────┴────────┐
                                    │                │
                           ┌────────▼────────┐ ┌────▼─────────┐
                           │ Payment Gateway │ │ Users        │
                           │ (Stripe)        │ │ Service      │
                           └────────┬────────┘ └──────────────┘
                                    │
                           ┌────────▼────────┐
                           │ Update         │
                           │ Subscription   │
                           │ Status         │
                           └────────────────┘
```

**Steps:**
1. Client subscribes to plan
2. Billing Service validates plan and user eligibility
3. Payment processed via Payment Gateway (Stripe)
4. Subscription record created in database
5. Users Service updates user subscription status
6. Notification Service sends confirmation email
7. Response returned to client

---

## 7. Request Expiration Flow (Background Job)

```
┌──────────────┐     ┌─────────────┐     ┌────────────┐
│ Cron Job     │────▶│ Parts       │────▶│ PostgreSQL │
│ (Scheduler)  │     │ Service     │     └────────────┘
└──────────────┘     └──────┬──────┘
                            │
                    ┌───────┴────────┐
                    │                │
           ┌────────▼────────┐ ┌────▼─────────┐
           │ Notification    │ │ Update       │
           │ Service         │ │ Request      │
           └────────┬────────┘ │ Status       │
                    │          └──────────────┘
           ┌────────▼────────┐
           │ Notify         │
           │ Requestor      │
           └─────────────────┘
```

**Steps:**
1. Cron job runs daily to check expired requests
2. Parts Service queries requests expiring today (60 days old)
3. Request status updated to "expired"
4. Notification Service notifies requestor
5. Optional: Auto-renewal if user has subscription

---

## 8. OAuth Authentication Flow

```
┌─────────┐     ┌──────────────┐     ┌─────────────┐     ┌──────────────┐
│ Client  │────▶│ API Gateway  │────▶│ Auth        │────▶│ OAuth        │
└─────────┘     └──────────────┘     │ Service    │     │ Provider     │
                                     └──────┬──────┘     │ (Google/FB)  │
                                            │            └──────┬───────┘
                                            │                   │
                                            │            ┌──────▼───────┐
                                            │            │ OAuth Token  │
                                            │            │ Validation   │
                                            │            └──────┬───────┘
                                            │                   │
                                    ┌───────┴───────────────────┴───────┐
                                    │                                   │
                           ┌────────▼────────┐                 ┌───────▼────────┐
                           │ Create/Update   │                 │ Users Service  │
                           │ User Account    │                 │ (Profile)      │
                           └────────┬────────┘                 └────────────────┘
                                    │
                           ┌────────▼────────┐
                           │ Generate JWT    │
                           │ Token           │
                           └────────┬────────┘
                                    │
                           ┌────────▼────────┐
                           │ Return Token   │
                           │ to Client      │
                           └────────────────┘
```

**Steps:**
1. Client initiates OAuth flow with provider
2. Provider redirects with authorization code
3. Client exchanges code for access token
4. Client sends access token to Auth Service
5. Auth Service validates token with provider
6. Auth Service creates/updates user account
7. Users Service creates/updates profile
8. JWT token generated and returned

---

## 9. Search Flow

```
┌─────────┐     ┌──────────────┐     ┌─────────────┐     ┌────────────┐
│ Client  │────▶│ API Gateway  │────▶│ Service     │────▶│ PostgreSQL │
└─────────┘     └──────────────┘     │ (Parts/     │     └────────────┘
                                     │  Users)     │
                                     └──────┬──────┘
                                            │
                                    ┌───────┴────────┐
                                    │                │
                           ┌────────▼────────┐ ┌────▼─────────┐
                           │ Redis Cache     │ │ Elasticsearch│
                           │ (Frequent)      │ │ (Future)     │
                           └─────────────────┘ └──────────────┘
```

**Steps:**
1. Client sends search query
2. Service checks Redis cache
3. If cache miss, query PostgreSQL
4. Results cached in Redis
5. Results returned to client

---

## 10. File Upload Flow

```
┌─────────┐     ┌──────────────┐     ┌─────────────┐     ┌────────────┐
│ Client  │────▶│ API Gateway  │────▶│ Service     │────▶│ S3/MinIO   │
└─────────┘     └──────────────┘     │ (Parts/     │     └────────────┘
                                     │  Chat)      │
                                     └──────┬──────┘
                                            │
                                    ┌───────┴────────┐
                                    │                │
                           ┌────────▼────────┐ ┌────▼─────────┐
                           │ Validate File   │ │ Generate     │
                           │ (Size/Type)     │ │ Presigned URL│
                           └─────────────────┘ └──────────────┘
```

**Steps:**
1. Client uploads file (image/document)
2. Service validates file (size, type)
3. File uploaded to S3/MinIO
4. File URL stored in database
5. Response with file URL returned

---

## Data Flow Patterns

### Synchronous Communication
- Used for: Real-time operations requiring immediate response
- Examples: Login, Create Request, Send Message
- Pattern: REST API calls

### Asynchronous Communication
- Used for: Background processing, notifications
- Examples: Email sending, Request expiration, Analytics
- Pattern: Message Queue (Redis Pub/Sub or RabbitMQ)

### Caching Strategy
- **L1 Cache (In-Memory)**: Frequently accessed user data
- **L2 Cache (Redis)**: Search results, session data
- **CDN**: Static assets, images

### Database Access Patterns
- **Read Operations**: Direct queries, read replicas for heavy reads
- **Write Operations**: Primary database, transaction support
- **Cross-Service Queries**: Avoided; use API calls instead
