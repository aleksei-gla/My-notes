# ZipParts - Prisma Database Schema

## Overview

This directory contains the complete Prisma schema for the ZipParts platform. The schema defines all database entities, relationships, indexes, and enums.

## Files

- `schema.prisma` - Complete Prisma schema definition
- `ER_DIAGRAM.md` - Visual entity relationship diagram
- `README.md` - This file

## Quick Start

### 1. Install Dependencies

```bash
npm install @prisma/client prisma
```

### 2. Set Environment Variable

```bash
DATABASE_URL="postgresql://user:password@localhost:5432/zipparts_db?schema=public"
```

### 3. Generate Prisma Client

```bash
npx prisma generate
```

### 4. Run Migrations

```bash
# Create initial migration
npx prisma migrate dev --name init

# Apply migrations in production
npx prisma migrate deploy
```

### 5. Use Prisma Client

```typescript
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

// Example query
const user = await prisma.user.findUnique({
  where: { email: 'user@example.com' },
  include: {
    personalProfile: true,
    partRequests: true
  }
})
```

## Schema Structure

### Entities

1. **User** - Core user accounts
2. **PersonalProfile** - Individual user profiles
3. **CompanyProfile** - Business user profiles
4. **Vehicle** - User vehicles
5. **PartRequest** - Parts requests
6. **RequestedPart** - Parts in a request
7. **SupplierResponse** - Supplier responses to requests
8. **ResponsePart** - Parts in a supplier response
9. **Subscription** - User subscriptions
10. **LicenseKey** - License keys for subscriptions
11. **Payment** - Payment transactions
12. **Chat** - Chat conversations
13. **ChatParticipant** - Chat participants (many-to-many)
14. **Message** - Chat messages
15. **Notification** - User notifications
16. **OAuthAccount** - OAuth provider accounts

### Enums

- `AccountType` - User account types
- `CompanyType` - Company legal types
- `SubscriptionType` - Subscription tiers
- `RequestTargetType` - Request target audience
- `AvailabilityStatus` - Part availability status
- `RequestStatus` - Request status
- `ResponseStatus` - Response status
- `PaymentStatus` - Payment status
- `SubscriptionStatus` - Subscription status
- `MessageStatus` - Message delivery status
- `NotificationType` - Notification types
- `NotificationStatus` - Notification read status

## Common Queries

### Create User with Profile

```typescript
const user = await prisma.user.create({
  data: {
    email: 'user@example.com',
    accountType: 'INDIVIDUAL',
    personalProfile: {
      create: {
        firstName: 'John',
        lastName: 'Doe',
        phone: '+1234567890'
      }
    }
  }
})
```

### Create Part Request

```typescript
const request = await prisma.partRequest.create({
  data: {
    userId: user.id,
    title: 'Need Front Bumper',
    requestTarget: 'ALL',
    expiresAt: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days
    requestedParts: {
      create: [
        {
          partName: 'Front Bumper',
          partNumber: '12345-ABC',
          condition: 'used',
          quantity: 1
        }
      ]
    }
  },
  include: {
    requestedParts: true,
    user: {
      include: {
        personalProfile: true
      }
    }
  }
})
```

### Get Active Requests with Responses

```typescript
const requests = await prisma.partRequest.findMany({
  where: {
    status: 'ACTIVE',
    expiresAt: {
      gt: new Date()
    }
  },
  include: {
    requestedParts: true,
    supplierResponses: {
      where: {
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
    }
  },
  orderBy: {
    createdAt: 'desc'
  }
})
```

### Create Supplier Response

```typescript
const response = await prisma.supplierResponse.create({
  data: {
    partRequestId: request.id,
    userId: supplier.id,
    message: 'We have this part in stock',
    totalPrice: 250.00,
    shippingCost: 15.00,
    responseParts: {
      create: {
        partName: 'Front Bumper',
        condition: 'used',
        availabilityStatus: 'IN_STOCK',
        quantity: 1,
        unitPrice: 250.00
      }
    }
  }
})
```

### Get User's Unread Notifications

```typescript
const notifications = await prisma.notification.findMany({
  where: {
    receiverId: user.id,
    status: 'UNREAD'
  },
  orderBy: {
    createdAt: 'desc'
  },
  take: 20
})
```

### Create Chat and Send Message

```typescript
// Create chat
const chat = await prisma.chat.create({
  data: {
    participants: {
      create: [
        { userId: user1.id },
        { userId: user2.id }
      ]
    }
  }
})

// Send message
const message = await prisma.message.create({
  data: {
    chatId: chat.id,
    senderId: user1.id,
    content: 'Hello, I have the part you need'
  }
})
```

## Database Migrations

### Create Migration

```bash
npx prisma migrate dev --name add_new_field
```

### Reset Database (Development Only)

```bash
npx prisma migrate reset
```

### View Migration Status

```bash
npx prisma migrate status
```

## Prisma Studio

Open Prisma Studio to view and edit data:

```bash
npx prisma studio
```

## Indexes

The schema includes optimized indexes for:
- Foreign keys (automatic)
- Common query patterns
- Search fields
- Status filters
- Date ranges

See `DATABASE_DESIGN.md` for detailed indexing strategy.

## Relationships

All relationships are properly defined with:
- Foreign key constraints
- Cascade delete rules
- Optional relationships where appropriate

See `ER_DIAGRAM.md` for visual relationship diagrams.

## Best Practices

1. **Always use transactions** for multi-step operations
2. **Use select** instead of include when possible
3. **Paginate** large result sets
4. **Use indexes** for frequently queried fields
5. **Validate data** before database operations
6. **Handle errors** gracefully

## Troubleshooting

### Connection Issues

```bash
# Test database connection
npx prisma db pull
```

### Schema Sync Issues

```bash
# Reset and regenerate
npx prisma migrate reset
npx prisma generate
```

### Migration Conflicts

```bash
# Resolve conflicts manually
npx prisma migrate resolve --applied <migration_name>
```

## Resources

- [Prisma Documentation](https://www.prisma.io/docs)
- [Prisma Client API](https://www.prisma.io/docs/reference/api-reference/prisma-client-reference)
- [Database Design Documentation](../../../DATABASE_DESIGN.md)
- [ER Diagram](./ER_DIAGRAM.md)
