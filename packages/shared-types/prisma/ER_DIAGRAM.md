# ZipParts - Entity Relationship Diagram (Detailed)

## Visual ER Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              ZIPPARTS DATABASE SCHEMA                               │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────┐
│                                    USER ENTITY                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ User                                                                         │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id (UUID)                                                                │  │
│  │ UQ: email                                                                    │  │
│  │     accountType (ENUM)                                                       │  │
│  │     isActive (Boolean)                                                      │  │
│  │     emailVerified (Boolean)                                                  │  │
│  │     createdAt, updatedAt                                                     │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                      │
│  Relationships:                                                                      │
│    │                                                                                │
│    ├──1:1──→ PersonalProfile                                                        │
│    ├──1:1──→ CompanyProfile                                                         │
│    ├──1:N──→ Vehicle                                                                │
│    ├──1:N──→ PartRequest                                                            │
│    ├──1:N──→ SupplierResponse                                                       │
│    ├──1:N──→ Subscription                                                           │
│    ├──1:N──→ LicenseKey                                                             │
│    ├──1:N──→ Payment                                                                │
│    ├──N:M──→ Chat (via ChatParticipant)                                             │
│    ├──1:N──→ Message                                                                │
│    ├──1:N──→ Notification (as receiver)                                             │
│    ├──1:N──→ Notification (as sender, optional)                                     │
│    └──1:N──→ OAuthAccount                                                           │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              PROFILE ENTITIES                                       │
│                                                                                      │
│  ┌──────────────────────────────┐        ┌──────────────────────────────┐          │
│  │ PersonalProfile              │        │ CompanyProfile               │          │
│  │ ──────────────────────────── │        │ ──────────────────────────── │          │
│  │ PK: id                       │        │ PK: id                       │          │
│  │ FK: userId (UQ)              │        │ FK: userId (UQ)              │          │
│  │     firstName, lastName      │        │     companyName              │          │
│  │     phone, address           │        │     companyType (ENUM)       │          │
│  │     city, state, zipCode     │        │     taxId, registrationNumber │          │
│  │     country, avatarUrl       │        │     website, phone, email     │          │
│  │     bio                      │        │     address, city, state     │          │
│  │     createdAt, updatedAt    │        │     zipCode, country         │          │
│  └──────────────────────────────┘        │     logoUrl, description     │          │
│                                          │     yearEstablished          │          │
│                                          │     employeeCount            │          │
│                                          │     createdAt, updatedAt    │          │
│                                          └──────────────────────────────┘          │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────┐
│                              VEHICLE ENTITY                                         │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ Vehicle                                                                       │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │ FK: userId                                                                    │  │
│  │     make, model, year                                                         │  │
│  │     vin (optional), licensePlate (optional)                                   │  │
│  │     color, mileage, notes                                                     │  │
│  │     createdAt, updatedAt                                                     │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                      │
│  Relationships:                                                                      │
│    │                                                                                │
│    └──N:1──→ User                                                                   │
│    └──1:N──→ PartRequest (optional)                                                 │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────┐
│                         PART REQUEST ENTITIES                                      │
│                                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ PartRequest                                                                  │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │ FK: userId, vehicleId (optional)                                             │  │
│  │     title, description                                                       │  │
│  │     requestTarget (ENUM)                                                     │  │
│  │     status (ENUM)                                                            │  │
│  │     urgency, expiresAt                                                       │  │
│  │     fulfilledAt (optional)                                                   │  │
│  │     createdAt, updatedAt                                                     │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
│    │                                                                                │
│    ├──1:N──→ RequestedPart                                                         │
│    ├──1:N──→ SupplierResponse                                                      │
│    └──1:N──→ PartRequestAttachment                                                 │
│                                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ RequestedPart                                                                │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │ FK: partRequestId                                                            │  │
│  │     partName, partNumber (optional)                                          │  │
│  │     oemNumber (optional)                                                     │  │
│  │     condition, quantity                                                      │  │
│  │     notes                                                                    │  │
│  │     createdAt, updatedAt                                                     │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ PartRequestAttachment                                                        │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │ FK: partRequestId                                                            │  │
│  │     fileName, fileUrl                                                        │  │
│  │     fileType, fileSize                                                       │  │
│  │     uploadedAt                                                               │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────┐
│                        SUPPLIER RESPONSE ENTITIES                                   │
│                                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ SupplierResponse                                                             │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │ FK: partRequestId, userId                                                    │  │
│  │     message                                                                  │  │
│  │     status (ENUM)                                                            │  │
│  │     totalPrice, shippingCost                                                │  │
│  │     estimatedDeliveryDays                                                    │  │
│  │     warranty, notes                                                          │  │
│  │     respondedAt, acceptedAt, rejectedAt                                     │  │
│  │     createdAt, updatedAt                                                     │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
│    │                                                                                │
│    ├──1:N──→ ResponsePart                                                          │
│    └──1:N──→ ResponseAttachment                                                    │
│                                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ ResponsePart                                                                 │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │ FK: supplierResponseId                                                        │  │
│  │     requestedPartId (optional)                                                │  │
│  │     partName, partNumber (optional)                                          │  │
│  │     oemNumber (optional)                                                     │  │
│  │     condition                                                                │  │
│  │     availabilityStatus (ENUM)                                                 │  │
│  │     quantity, unitPrice                                                       │  │
│  │     notes                                                                    │  │
│  │     createdAt, updatedAt                                                     │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ ResponseAttachment                                                           │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │ FK: supplierResponseId                                                        │  │
│  │     fileName, fileUrl                                                        │  │
│  │     fileType, fileSize                                                       │  │
│  │     uploadedAt                                                               │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────┐
│                        SUBSCRIPTION & BILLING ENTITIES                             │
│                                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ Subscription                                                                 │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │ FK: userId                                                                    │  │
│  │ UQ: stripeSubscriptionId (optional)                                          │  │
│  │     subscriptionType (ENUM)                                                   │  │
│  │     status (ENUM)                                                            │  │
│  │     currentPeriodStart, currentPeriodEnd                                      │  │
│  │     cancelAtPeriodEnd                                                        │  │
│  │     cancelledAt, trialStart, trialEnd                                         │  │
│  │     stripeCustomerId                                                         │  │
│  │     createdAt, updatedAt                                                     │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
│    │                                                                                │
│    ├──1:N──→ Payment                                                               │
│    └──1:N──→ LicenseKey                                                            │
│                                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ Payment                                                                       │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │ FK: userId, subscriptionId (optional)                                        │  │
│  │ UQ: stripePaymentId (optional)                                                │  │
│  │     amount, currency                                                         │  │
│  │     status (ENUM)                                                            │  │
│  │     paymentMethod                                                            │  │
│  │     stripeInvoiceId                                                           │  │
│  │     description, metadata (JSON)                                               │  │
│  │     paidAt, refundedAt                                                        │  │
│  │     createdAt, updatedAt                                                     │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ LicenseKey                                                                    │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │ FK: userId, subscriptionId (optional)                                        │  │
│  │ UQ: key                                                                      │  │
│  │     isActive                                                                 │  │
│  │     expiresAt (optional)                                                      │  │
│  │     activatedAt, deactivatedAt                                               │  │
│  │     createdAt, updatedAt                                                     │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────┐
│                            CHAT & MESSAGING ENTITIES                                │
│                                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ Chat                                                                          │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │     createdAt, updatedAt                                                     │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
│    │                                                                                │
│    ├──N:M──→ User (via ChatParticipant)                                             │
│    └──1:N──→ Message                                                                │
│                                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ ChatParticipant                                                               │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │ FK: chatId, userId                                                           │  │
│  │ UQ: (chatId, userId)                                                         │  │
│  │     joinedAt, leftAt (optional)                                              │  │
│  │     lastReadAt (optional)                                                     │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ Message                                                                       │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │ FK: chatId, senderId                                                         │  │
│  │     content                                                                   │  │
│  │     status (ENUM)                                                            │  │
│  │     editedAt, deletedAt (optional)                                           │  │
│  │     createdAt, updatedAt                                                     │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
│    │                                                                                │
│    └──1:N──→ MessageAttachment                                                     │
│                                                                                      │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ MessageAttachment                                                             │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │ FK: messageId                                                                │  │
│  │     fileName, fileUrl                                                        │  │
│  │     fileType, fileSize                                                       │  │
│  │     uploadedAt                                                               │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────┐
│                           NOTIFICATION ENTITY                                        │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ Notification                                                                 │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │ FK: senderId (optional), receiverId                                         │  │
│  │     type (ENUM)                                                              │  │
│  │     title, message                                                           │  │
│  │     status (ENUM)                                                            │  │
│  │     metadata (JSON, optional)                                                 │  │
│  │     readAt, archivedAt (optional)                                           │  │
│  │     createdAt, updatedAt                                                     │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────┐
│                           OAUTH ACCOUNT ENTITY                                       │
│  ┌──────────────────────────────────────────────────────────────────────────────┐  │
│  │ OAuthAccount                                                                 │  │
│  │ ──────────────────────────────────────────────────────────────────────────── │  │
│  │ PK: id                                                                       │  │
│  │ FK: userId                                                                    │  │
│  │ UQ: (provider, providerId)                                                   │  │
│  │     provider, providerId                                                     │  │
│  │     accessToken, refreshToken (optional)                                      │  │
│  │     expiresAt (optional)                                                      │  │
│  │     createdAt, updatedAt                                                     │  │
│  └──────────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────────────┘
```

## Relationship Summary Table

| Parent Entity | Child Entity | Relationship | Cascade Rule | Optional |
|--------------|--------------|--------------|--------------|----------|
| User | PersonalProfile | 1:1 | Cascade | Yes |
| User | CompanyProfile | 1:1 | Cascade | Yes |
| User | Vehicle | 1:N | Cascade | No |
| User | PartRequest | 1:N | Cascade | No |
| User | SupplierResponse | 1:N | Cascade | No |
| User | Subscription | 1:N | Cascade | No |
| User | LicenseKey | 1:N | Cascade | No |
| User | Payment | 1:N | Cascade | No |
| User | ChatParticipant | N:M | Cascade | No |
| User | Message | 1:N | Cascade | No |
| User | Notification (receiver) | 1:N | Cascade | No |
| User | Notification (sender) | 1:N | SetNull | Yes |
| User | OAuthAccount | 1:N | Cascade | No |
| Vehicle | PartRequest | 1:N | SetNull | Yes |
| PartRequest | RequestedPart | 1:N | Cascade | No |
| PartRequest | SupplierResponse | 1:N | Cascade | No |
| PartRequest | PartRequestAttachment | 1:N | Cascade | No |
| SupplierResponse | ResponsePart | 1:N | Cascade | No |
| SupplierResponse | ResponseAttachment | 1:N | Cascade | No |
| Subscription | Payment | 1:N | SetNull | Yes |
| Subscription | LicenseKey | 1:N | SetNull | Yes |
| Chat | ChatParticipant | 1:N | Cascade | No |
| Chat | Message | 1:N | Cascade | No |
| Message | MessageAttachment | 1:N | Cascade | No |

## Enum Values Reference

### AccountType
- INDIVIDUAL
- WRECKER
- PARTS_SHOP
- MECHANIC
- REPAIR_SHOP

### CompanyType
- SOLE_PROPRIETORSHIP
- PARTNERSHIP
- LLC
- CORPORATION
- OTHER

### SubscriptionType
- FREE
- BASIC
- PROFESSIONAL
- ENTERPRISE

### RequestTargetType
- ALL
- WRECKERS_ONLY
- PARTS_SHOPS_ONLY
- MECHANICS_ONLY
- REPAIR_SHOPS_ONLY

### AvailabilityStatus
- IN_STOCK
- OUT_OF_STOCK
- BACKORDER
- DISCONTINUED
- AVAILABLE_SOON

### RequestStatus
- ACTIVE
- CLOSED
- CANCELLED
- EXPIRED
- FULFILLED

### ResponseStatus
- PENDING
- ACCEPTED
- REJECTED
- EXPIRED

### PaymentStatus
- PENDING
- COMPLETED
- FAILED
- REFUNDED
- CANCELLED

### SubscriptionStatus
- ACTIVE
- CANCELLED
- EXPIRED
- SUSPENDED

### MessageStatus
- SENT
- DELIVERED
- READ
- FAILED

### NotificationType
- PARTS_REQUEST_RESPONSE
- NEW_MESSAGE
- SUBSCRIPTION_EXPIRING
- PAYMENT_RECEIVED
- REQUEST_EXPIRED
- SYSTEM_ANNOUNCEMENT

### NotificationStatus
- UNREAD
- READ
- ARCHIVED
