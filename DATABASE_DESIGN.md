# ZipParts - Database Design Documentation

## Overview

This document provides a complete database design for the ZipParts platform using PostgreSQL and Prisma ORM. The design follows best practices for scalability, performance, and data integrity.

---

## Table of Contents

1. [Entity Relationship Diagram](#entity-relationship-diagram)
2. [Relationships Explanation](#relationships-explanation)
3. [Indexing Strategy](#indexing-strategy)
4. [Query Optimization](#query-optimization)
5. [Data Integrity Rules](#data-integrity-rules)

---

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           DATABASE SCHEMA                                   │
└─────────────────────────────────────────────────────────────────────────────┘

┌──────────────┐
│    User      │
│──────────────│
│ id (PK)      │
│ email (UQ)   │
│ accountType  │
│ isActive     │
└──────┬───────┘
       │
       │ 1:1
       ├──────────────────┐
       │                  │
       │                  │
┌──────▼──────┐   ┌───────▼──────┐
│ Personal    │   │  Company     │
│ Profile     │   │  Profile     │
│─────────────│   │──────────────│
│ id (PK)     │   │ id (PK)      │
│ userId (FK) │   │ userId (FK)  │
│ firstName   │   │ companyName  │
│ lastName    │   │ companyType  │
└─────────────┘   └──────────────┘
       │
       │ 1:N
       ├──────────────────────────────────────────────────────────────┐
       │                                                              │
       │                                                              │
┌──────▼──────┐  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│  Vehicle    │  │ PartRequest  │  │ Subscription │  │  Payment    │
│─────────────│  │──────────────│  │──────────────│  │─────────────│
│ id (PK)     │  │ id (PK)      │  │ id (PK)      │  │ id (PK)     │
│ userId (FK) │  │ userId (FK)  │  │ userId (FK)  │  │ userId (FK) │
│ make        │  │ vehicleId(FK)│  │ type         │  │ amount      │
│ model       │  │ status       │  │ status       │  │ status      │
│ year        │  │ expiresAt    │  │ periodEnd    │  │             │
└─────────────┘  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘
                        │                  │                  │
                        │ 1:N              │ 1:N              │
                        │                  │                  │
            ┌───────────┼──────────┐       │                  │
            │           │          │       │                  │
    ┌───────▼──────┐ ┌──▼──────┐  │  ┌────▼──────┐          │
    │ Requested   │ │Supplier │  │  │ License   │          │
    │ Part        │ │Response │  │  │ Key       │          │
    │─────────────│ │─────────│  │  │───────────│          │
    │ id (PK)     │ │ id (PK) │  │  │ id (PK)   │          │
    │ requestId   │ │ reqId   │  │  │ userId    │          │
    │ partName    │ │ userId  │  │  │ subId     │          │
    │ partNumber  │ │ status  │  │  │ key       │          │
    └─────────────┘ └────┬────┘  │  └───────────┘          │
                          │       │                         │
                          │ 1:N   │                         │
                          │       │                         │
                  ┌───────▼───────┐                        │
                  │ ResponsePart  │                        │
                  │───────────────│                        │
                  │ id (PK)       │                        │
                  │ responseId    │                        │
                  │ partName      │                        │
                  │ availability  │                        │
                  └───────────────┘                        │
                                                           │
       ┌───────────────────────────────────────────────────┼──────────────┐
       │                                                   │              │
       │                                                   │              │
┌──────▼──────┐                                    ┌──────▼──────┐  ┌───▼──────┐
│    Chat     │                                    │ Notification│  │ OAuth    │
│─────────────│                                    │─────────────│  │ Account  │
│ id (PK)     │                                    │ id (PK)     │  │──────────│
└──────┬──────┘                                    │ receiverId  │  │ id (PK)  │
       │                                           │ type        │  │ userId   │
       │ N:M                                       │ status      │  │ provider │
       │                                           └─────────────┘  └──────────┘
┌──────▼──────────────┐
│ ChatParticipant    │
│─────────────────────│
│ id (PK)            │
│ chatId (FK)        │
│ userId (FK)        │
│ lastReadAt         │
└──────┬─────────────┘
       │
       │ 1:N
       │
┌──────▼──────┐
│  Message    │
│─────────────│
│ id (PK)     │
│ chatId (FK) │
│ senderId    │
│ content     │
│ status      │
└─────────────┘
```

---

## Relationships Explanation

### 1. User → PersonalProfile (One-to-One)
- **Relationship**: Each user can have exactly one personal profile
- **Cascade**: If user is deleted, personal profile is deleted
- **Use Case**: Stores individual user information (name, phone, address)
- **Optional**: Yes (users without personal profiles can exist)

### 2. User → CompanyProfile (One-to-One)
- **Relationship**: Each user can have exactly one company profile
- **Cascade**: If user is deleted, company profile is deleted
- **Use Case**: Stores business information for business account types
- **Optional**: Yes (only for business account types)

### 3. User → Vehicle (One-to-Many)
- **Relationship**: Each user can have multiple vehicles
- **Cascade**: If user is deleted, all vehicles are deleted
- **Use Case**: Users register their vehicles for parts requests
- **Index**: Indexed on userId, make/model/year for quick lookups

### 4. User → PartRequest (One-to-Many)
- **Relationship**: Each user can create multiple part requests
- **Cascade**: If user is deleted, all part requests are deleted
- **Use Case**: Users request parts for their vehicles
- **Index**: Multiple indexes for filtering by user, status, expiration

### 5. PartRequest → Vehicle (Many-to-One, Optional)
- **Relationship**: A part request can be associated with a vehicle
- **Cascade**: If vehicle is deleted, part request remains (SetNull)
- **Use Case**: Link requests to specific vehicles
- **Optional**: Yes (users can request parts without vehicle registration)

### 6. PartRequest → RequestedPart (One-to-Many)
- **Relationship**: Each part request can have multiple requested parts
- **Cascade**: If part request is deleted, all requested parts are deleted
- **Use Case**: Users can request multiple parts in one request
- **Index**: Indexed on partRequestId, partName, partNumber for search

### 7. PartRequest → SupplierResponse (One-to-Many)
- **Relationship**: Each part request can have multiple supplier responses
- **Cascade**: If part request is deleted, all responses are deleted
- **Use Case**: Multiple suppliers can respond to the same request
- **Index**: Indexed on partRequestId and status for filtering

### 8. SupplierResponse → User (Many-to-One)
- **Relationship**: Each supplier response belongs to one user (supplier)
- **Cascade**: If user is deleted, all their responses are deleted
- **Use Case**: Track which supplier provided each response
- **Index**: Indexed on userId for supplier's response history

### 9. SupplierResponse → ResponsePart (One-to-Many)
- **Relationship**: Each supplier response can include multiple parts
- **Cascade**: If response is deleted, all response parts are deleted
- **Use Case**: Suppliers can offer multiple parts in one response
- **Index**: Indexed on supplierResponseId and availability status

### 10. User → Subscription (One-to-Many)
- **Relationship**: Each user can have multiple subscriptions (history)
- **Cascade**: If user is deleted, all subscriptions are deleted
- **Use Case**: Track subscription history and current active subscription
- **Index**: Indexed on userId, status, and period end for active subscription queries

### 11. Subscription → Payment (One-to-Many)
- **Relationship**: Each subscription can have multiple payments
- **Cascade**: If subscription is deleted, payments remain (SetNull for history)
- **Use Case**: Track payment history for subscriptions
- **Index**: Indexed on subscriptionId and status

### 12. Subscription → LicenseKey (One-to-Many, Optional)
- **Relationship**: Each subscription can have multiple license keys
- **Cascade**: If subscription is deleted, license keys remain (SetNull)
- **Use Case**: Generate license keys for enterprise subscriptions
- **Optional**: Yes (not all subscriptions have license keys)

### 13. User → LicenseKey (One-to-Many)
- **Relationship**: Each user can have multiple license keys
- **Cascade**: If user is deleted, all license keys are deleted
- **Use Case**: Users can have multiple active licenses
- **Index**: Indexed on userId, key, and expiration

### 14. User → Payment (One-to-Many)
- **Relationship**: Each user can have multiple payments
- **Cascade**: If user is deleted, all payments are deleted
- **Use Case**: Track all payments made by a user
- **Index**: Indexed on userId, status, and creation date

### 15. User ↔ Chat (Many-to-Many via ChatParticipant)
- **Relationship**: Users can participate in multiple chats
- **Cascade**: If user is deleted, chat participation is deleted
- **Use Case**: Users can have multiple conversations
- **Index**: Indexed on userId and chatId for quick lookups

### 16. Chat → Message (One-to-Many)
- **Relationship**: Each chat can have multiple messages
- **Cascade**: If chat is deleted, all messages are deleted
- **Use Case**: Messages belong to a conversation
- **Index**: Indexed on chatId and createdAt for chronological retrieval

### 17. Message → User (Many-to-One)
- **Relationship**: Each message has one sender
- **Cascade**: If user is deleted, messages remain (for chat history)
- **Use Case**: Track message sender
- **Index**: Indexed on senderId for user's message history

### 18. User → Notification (One-to-Many)
- **Relationship**: Each user can receive multiple notifications
- **Cascade**: If user is deleted, all notifications are deleted
- **Use Case**: In-app and email notifications
- **Index**: Indexed on receiverId, status, and createdAt for unread notifications

### 19. User → OAuthAccount (One-to-Many)
- **Relationship**: Each user can have multiple OAuth accounts
- **Cascade**: If user is deleted, OAuth accounts are deleted
- **Use Case**: Users can link multiple OAuth providers
- **Index**: Indexed on userId and provider/providerId for quick lookups

---

## Indexing Strategy

### Primary Indexes (Automatic)
- All tables have primary key indexes on `id` field
- Unique constraints create indexes automatically

### Foreign Key Indexes
All foreign keys are indexed for:
- Fast joins
- Cascade operations
- Referential integrity checks

### Composite Indexes

#### User Table
```sql
-- Account type filtering
CREATE INDEX idx_users_account_type ON users(account_type);

-- Active user queries
CREATE INDEX idx_users_is_active ON users(is_active);

-- User creation date (for analytics)
CREATE INDEX idx_users_created_at ON users(created_at);
```

#### PartRequest Table
```sql
-- Status and expiration queries (most common)
CREATE INDEX idx_part_requests_status_expires ON part_requests(status, expires_at);

-- User's active requests
CREATE INDEX idx_part_requests_user_status ON part_requests(user_id, status);

-- Request target filtering
CREATE INDEX idx_part_requests_target ON part_requests(request_target);
```

#### SupplierResponse Table
```sql
-- Responses by request and status
CREATE INDEX idx_responses_request_status ON supplier_responses(part_request_id, status);

-- Supplier's response history
CREATE INDEX idx_responses_user ON supplier_responses(user_id);
```

#### Subscription Table
```sql
-- Active subscriptions by user
CREATE INDEX idx_subscriptions_user_status ON subscriptions(user_id, status);

-- Expiring subscriptions (for notifications)
CREATE INDEX idx_subscriptions_period_end ON subscriptions(current_period_end);

-- Stripe integration
CREATE INDEX idx_subscriptions_stripe_id ON subscriptions(stripe_subscription_id);
```

#### Payment Table
```sql
-- User payment history
CREATE INDEX idx_payments_user_status ON payments(user_id, status);

-- Payment date queries
CREATE INDEX idx_payments_created_at ON payments(created_at);
```

#### Notification Table
```sql
-- Unread notifications by user
CREATE INDEX idx_notifications_user_status ON notifications(receiver_id, status);

-- Recent notifications
CREATE INDEX idx_notifications_user_created ON notifications(receiver_id, created_at DESC);
```

#### ChatParticipant Table
```sql
-- User's unread messages
CREATE INDEX idx_chat_participants_user_read ON chat_participants(user_id, last_read_at);
```

#### Message Table
```sql
-- Messages in chat (chronological)
CREATE INDEX idx_messages_chat_created ON messages(chat_id, created_at DESC);

-- Message status tracking
CREATE INDEX idx_messages_status ON messages(status);
```

### Search Indexes

#### RequestedPart Table
```sql
-- Part name search
CREATE INDEX idx_requested_parts_name ON requested_parts(part_name);

-- Part number lookup
CREATE INDEX idx_requested_parts_number ON requested_parts(part_number);

-- OEM number lookup
CREATE INDEX idx_requested_parts_oem ON requested_parts(oem_number);
```

#### ResponsePart Table
```sql
-- Availability filtering
CREATE INDEX idx_response_parts_availability ON response_parts(availability_status);

-- Part name search
CREATE INDEX idx_response_parts_name ON response_parts(part_name);
```

#### Vehicle Table
```sql
-- Vehicle search (make, model, year)
CREATE INDEX idx_vehicles_make_model_year ON vehicles(make, model, year);

-- VIN lookup
CREATE INDEX idx_vehicles_vin ON vehicles(vin);
```

#### CompanyProfile Table
```sql
-- Company name search
CREATE INDEX idx_company_profiles_name ON company_profiles(company_name);

-- Location search
CREATE INDEX idx_company_profiles_location ON company_profiles(city, state);
```

### Full-Text Search (Future Enhancement)
For advanced search capabilities, consider adding:
```sql
-- Full-text search on part names
CREATE INDEX idx_requested_parts_name_fts ON requested_parts USING gin(to_tsvector('english', part_name));

-- Full-text search on descriptions
CREATE INDEX idx_part_requests_description_fts ON part_requests USING gin(to_tsvector('english', description));
```

---

## Query Optimization

### Common Query Patterns

#### 1. Get User's Active Part Requests
```prisma
// Optimized with composite index on (userId, status)
const requests = await prisma.partRequest.findMany({
  where: {
    userId: userId,
    status: 'ACTIVE'
  },
  include: {
    requestedParts: true,
    vehicle: true
  }
});
```

#### 2. Get Expiring Requests (Background Job)
```prisma
// Optimized with composite index on (status, expiresAt)
const expiringRequests = await prisma.partRequest.findMany({
  where: {
    status: 'ACTIVE',
    expiresAt: {
      lte: new Date(Date.now() + 24 * 60 * 60 * 1000) // Next 24 hours
    }
  }
});
```

#### 3. Get Supplier Responses for Request
```prisma
// Optimized with composite index on (partRequestId, status)
const responses = await prisma.supplierResponse.findMany({
  where: {
    partRequestId: requestId,
    status: 'PENDING'
  },
  include: {
    user: {
      include: {
        companyProfile: true
      }
    },
    responseParts: true
  }
});
```

#### 4. Get User's Unread Notifications
```prisma
// Optimized with composite index on (receiverId, status)
const notifications = await prisma.notification.findMany({
  where: {
    receiverId: userId,
    status: 'UNREAD'
  },
  orderBy: {
    createdAt: 'desc'
  },
  take: 20
});
```

#### 5. Get Chat Messages (Paginated)
```prisma
// Optimized with composite index on (chatId, createdAt DESC)
const messages = await prisma.message.findMany({
  where: {
    chatId: chatId
  },
  orderBy: {
    createdAt: 'desc'
  },
  take: 50,
  skip: offset
});
```

#### 6. Search Parts by Name
```prisma
// Optimized with index on partName
const parts = await prisma.requestedPart.findMany({
  where: {
    partName: {
      contains: searchTerm,
      mode: 'insensitive'
    }
  },
  include: {
    partRequest: {
      include: {
        user: true
      }
    }
  }
});
```

---

## Data Integrity Rules

### Cascade Delete Rules

#### Full Cascade (Delete related records)
- User → PersonalProfile
- User → CompanyProfile
- User → Vehicle
- User → PartRequest
- User → SupplierResponse
- User → Subscription
- User → Payment
- User → LicenseKey
- User → ChatParticipant
- User → Notification
- User → OAuthAccount
- PartRequest → RequestedPart
- PartRequest → SupplierResponse
- PartRequest → PartRequestAttachment
- SupplierResponse → ResponsePart
- SupplierResponse → ResponseAttachment
- Subscription → Payment
- Chat → ChatParticipant
- Chat → Message
- Message → MessageAttachment

#### Set Null (Preserve related records)
- PartRequest → Vehicle (vehicleId set to null if vehicle deleted)
- Subscription → Payment (subscriptionId set to null if subscription deleted)
- Subscription → LicenseKey (subscriptionId set to null if subscription deleted)
- Notification → User (senderId set to null if sender deleted)

### Unique Constraints

- User.email (unique)
- User.id (primary key)
- PersonalProfile.userId (one-to-one)
- CompanyProfile.userId (one-to-one)
- LicenseKey.key (unique)
- ChatParticipant (chatId, userId) (unique pair)
- OAuthAccount (provider, providerId) (unique pair)
- Subscription.stripeSubscriptionId (unique)
- Payment.stripePaymentId (unique)

### Check Constraints (Application Level)

- Subscription: currentPeriodEnd > currentPeriodStart
- Payment: amount > 0
- PartRequest: expiresAt > createdAt
- LicenseKey: expiresAt > activatedAt (if both set)

---

## Performance Considerations

### 1. Pagination
All list queries should use pagination:
```prisma
{
  take: 20,
  skip: offset,
  orderBy: { createdAt: 'desc' }
}
```

### 2. Selective Field Loading
Use `select` instead of `include` when possible:
```prisma
{
  select: {
    id: true,
    title: true,
    status: true
  }
}
```

### 3. Connection Pooling
Configure Prisma connection pooling:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  // Connection pool settings
}
```

### 4. Query Batching
Use `Promise.all()` for independent queries:
```typescript
const [user, requests, responses] = await Promise.all([
  prisma.user.findUnique({ where: { id } }),
  prisma.partRequest.findMany({ where: { userId: id } }),
  prisma.supplierResponse.findMany({ where: { userId: id } })
]);
```

### 5. Database Maintenance
- Regular VACUUM and ANALYZE
- Monitor index usage
- Remove unused indexes
- Update statistics regularly

---

## Migration Strategy

### Initial Migration
```bash
npx prisma migrate dev --name init
```

### Adding Indexes
```bash
npx prisma migrate dev --name add_performance_indexes
```

### Schema Updates
Always test migrations in development first:
```bash
# Development
npx prisma migrate dev

# Production
npx prisma migrate deploy
```

---

## Summary

This database design provides:
- ✅ Complete entity relationships
- ✅ Optimized indexes for common queries
- ✅ Proper cascading rules for data integrity
- ✅ Scalable architecture
- ✅ Query optimization strategies
- ✅ Data integrity constraints

The schema is designed to handle high traffic, complex queries, and maintain data consistency across all microservices.
