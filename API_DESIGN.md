# ZipParts - API Design Specification

## API Versioning
All APIs use version prefix: `/api/v1`

## Authentication
All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <token>
```

## Base URL
- Development: `http://localhost:3000/api/v1`
- Production: `https://api.zipparts.com/api/v1`

---

## 1. Authentication Service APIs

### 1.1 Register User
```
POST /auth/register
Content-Type: application/json

Request Body:
{
  "email": "user@example.com",
  "password": "SecurePassword123!",
  "accountType": "individual" | "wrecker" | "parts_shop" | "mechanic" | "repair_shop",
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890"
}

Response: 201 Created
{
  "success": true,
  "message": "Registration successful. Please check your email for verification.",
  "data": {
    "userId": "uuid",
    "email": "user@example.com",
    "accountType": "individual",
    "emailVerified": false
  }
}
```

### 1.2 Login
```
POST /auth/login
Content-Type: application/json

Request Body:
{
  "email": "user@example.com",
  "password": "SecurePassword123!"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "token": "jwt_token",
    "refreshToken": "refresh_token",
    "expiresIn": 3600,
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "accountType": "individual",
      "emailVerified": true
    }
  }
}
```

### 1.3 OAuth Login (Google/Facebook)
```
POST /auth/oauth/{provider}
Content-Type: application/json

Request Body:
{
  "accessToken": "oauth_access_token"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "token": "jwt_token",
    "refreshToken": "refresh_token",
    "expiresIn": 3600,
    "user": { ... }
  }
}
```

### 1.4 Verify Email
```
GET /auth/verify-email?token={verification_token}

Response: 200 OK
{
  "success": true,
  "message": "Email verified successfully"
}
```

### 1.5 Refresh Token
```
POST /auth/refresh
Content-Type: application/json

Request Body:
{
  "refreshToken": "refresh_token"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "token": "new_jwt_token",
    "expiresIn": 3600
  }
}
```

### 1.6 Logout
```
POST /auth/logout
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

## 2. Users Service APIs

### 2.1 Get Current User Profile
```
GET /users/me
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "uuid",
    "email": "user@example.com",
    "accountType": "individual",
    "firstName": "John",
    "lastName": "Doe",
    "phone": "+1234567890",
    "emailVerified": true,
    "createdAt": "2026-03-10T00:00:00Z",
    "updatedAt": "2026-03-10T00:00:00Z",
    "profile": {
      "businessName": null,
      "address": null,
      "city": null,
      "state": null,
      "zipCode": null,
      "country": null
    }
  }
}
```

### 2.2 Update User Profile
```
PUT /users/me
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "firstName": "John",
  "lastName": "Doe",
  "phone": "+1234567890",
  "profile": {
    "businessName": "John's Auto Parts",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zipCode": "10001",
    "country": "USA"
  }
}

Response: 200 OK
{
  "success": true,
  "data": { ... }
}
```

### 2.3 Search Users
```
GET /users/search?q={query}&accountType={type}&page={page}&limit={limit}
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "users": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 100,
      "totalPages": 5
    }
  }
}
```

---

## 3. Parts Service APIs

### 3.1 Create Parts Request
```
POST /parts/requests
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "vehicleMake": "Toyota",
  "vehicleModel": "Camry",
  "vehicleYear": 2020,
  "partName": "Front Bumper",
  "partNumber": "12345-ABC",
  "description": "Looking for a front bumper in good condition",
  "condition": "new" | "used" | "refurbished" | "any",
  "urgency": "low" | "medium" | "high",
  "images": ["base64_encoded_image"]
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "uuid",
    "vehicleMake": "Toyota",
    "vehicleModel": "Camry",
    "vehicleYear": 2020,
    "partName": "Front Bumper",
    "status": "active",
    "expiresAt": "2026-05-09T00:00:00Z",
    "createdAt": "2026-03-10T00:00:00Z"
  }
}
```

### 3.2 Get Parts Requests
```
GET /parts/requests?status={status}&page={page}&limit={limit}
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "requests": [...],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 50,
      "totalPages": 3
    }
  }
}
```

### 3.3 Get Single Parts Request
```
GET /parts/requests/{requestId}
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "id": "uuid",
    "vehicleMake": "Toyota",
    "vehicleModel": "Camry",
    "vehicleYear": 2020,
    "partName": "Front Bumper",
    "description": "...",
    "status": "active",
    "expiresAt": "2026-05-09T00:00:00Z",
    "requestor": {
      "id": "uuid",
      "firstName": "John",
      "lastName": "Doe",
      "accountType": "individual"
    },
    "responses": [
      {
        "id": "uuid",
        "supplier": {
          "id": "uuid",
          "businessName": "ABC Parts",
          "accountType": "parts_shop"
        },
        "price": 250.00,
        "condition": "used",
        "availability": "in_stock",
        "message": "We have this part available",
        "createdAt": "2026-03-10T01:00:00Z"
      }
    ],
    "createdAt": "2026-03-10T00:00:00Z"
  }
}
```

### 3.4 Update Parts Request
```
PUT /parts/requests/{requestId}
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "status": "closed" | "active" | "cancelled",
  "description": "Updated description"
}

Response: 200 OK
{
  "success": true,
  "data": { ... }
}
```

### 3.5 Respond to Parts Request
```
POST /parts/requests/{requestId}/responses
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "price": 250.00,
  "condition": "used",
  "availability": "in_stock",
  "message": "We have this part available. Can ship immediately.",
  "images": ["base64_encoded_image"]
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "uuid",
    "requestId": "uuid",
    "supplierId": "uuid",
    "price": 250.00,
    "condition": "used",
    "availability": "in_stock",
    "message": "...",
    "createdAt": "2026-03-10T01:00:00Z"
  }
}
```

### 3.6 Search Parts Requests
```
GET /parts/requests/search?make={make}&model={model}&year={year}&partName={partName}
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "requests": [...],
    "pagination": { ... }
  }
}
```

---

## 4. Billing Service APIs

### 4.1 Get Subscription Plans
```
GET /billing/plans
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "plans": [
      {
        "id": "uuid",
        "name": "Basic",
        "accountType": "individual",
        "price": 9.99,
        "currency": "USD",
        "billingPeriod": "monthly",
        "features": [
          "5 parts requests per month",
          "Basic support"
        ]
      },
      {
        "id": "uuid",
        "name": "Professional",
        "accountType": "parts_shop",
        "price": 49.99,
        "currency": "USD",
        "billingPeriod": "monthly",
        "features": [
          "Unlimited parts requests",
          "Priority support",
          "Analytics dashboard"
        ]
      }
    ]
  }
}
```

### 4.2 Subscribe to Plan
```
POST /billing/subscribe
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "planId": "uuid",
  "paymentMethodId": "stripe_payment_method_id"
}

Response: 200 OK
{
  "success": true,
  "data": {
    "subscriptionId": "uuid",
    "planId": "uuid",
    "status": "active",
    "currentPeriodStart": "2026-03-10T00:00:00Z",
    "currentPeriodEnd": "2026-04-10T00:00:00Z"
  }
}
```

### 4.3 Get Current Subscription
```
GET /billing/subscription
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "subscriptionId": "uuid",
    "plan": {
      "id": "uuid",
      "name": "Professional",
      "price": 49.99
    },
    "status": "active",
    "currentPeriodStart": "2026-03-10T00:00:00Z",
    "currentPeriodEnd": "2026-04-10T00:00:00Z"
  }
}
```

### 4.4 Cancel Subscription
```
POST /billing/subscription/cancel
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "Subscription cancelled. Active until 2026-04-10"
}
```

### 4.5 Get Billing History
```
GET /billing/invoices?page={page}&limit={limit}
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "invoices": [
      {
        "id": "uuid",
        "amount": 49.99,
        "currency": "USD",
        "status": "paid",
        "paidAt": "2026-03-10T00:00:00Z",
        "downloadUrl": "https://..."
      }
    ],
    "pagination": { ... }
  }
}
```

---

## 5. Chat Service APIs

### 5.1 Get Conversations
```
GET /chat/conversations?page={page}&limit={limit}
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "conversations": [
      {
        "id": "uuid",
        "participant": {
          "id": "uuid",
          "firstName": "Jane",
          "lastName": "Smith",
          "accountType": "parts_shop"
        },
        "lastMessage": {
          "content": "Hello, I have the part you're looking for",
          "createdAt": "2026-03-10T02:00:00Z"
        },
        "unreadCount": 2,
        "updatedAt": "2026-03-10T02:00:00Z"
      }
    ],
    "pagination": { ... }
  }
}
```

### 5.2 Get Messages
```
GET /chat/conversations/{conversationId}/messages?page={page}&limit={limit}
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "messages": [
      {
        "id": "uuid",
        "senderId": "uuid",
        "content": "Hello, I have the part you're looking for",
        "attachments": [],
        "readAt": null,
        "createdAt": "2026-03-10T02:00:00Z"
      }
    ],
    "pagination": { ... }
  }
}
```

### 5.3 Send Message
```
POST /chat/conversations/{conversationId}/messages
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "content": "Thank you! What's the price?",
  "attachments": ["base64_encoded_file"]
}

Response: 201 Created
{
  "success": true,
  "data": {
    "id": "uuid",
    "senderId": "uuid",
    "content": "Thank you! What's the price?",
    "attachments": [],
    "readAt": null,
    "createdAt": "2026-03-10T02:30:00Z"
  }
}
```

### 5.4 Mark Messages as Read
```
PUT /chat/conversations/{conversationId}/read
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "Messages marked as read"
}
```

---

## 6. Notification Service APIs

### 6.1 Get Notifications
```
GET /notifications?page={page}&limit={limit}&unreadOnly={true|false}
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "uuid",
        "type": "parts_request_response",
        "title": "New response to your parts request",
        "message": "ABC Parts responded to your request for Front Bumper",
        "read": false,
        "createdAt": "2026-03-10T01:00:00Z",
        "metadata": {
          "requestId": "uuid",
          "responseId": "uuid"
        }
      }
    ],
    "pagination": { ... }
  }
}
```

### 6.2 Mark Notification as Read
```
PUT /notifications/{notificationId}/read
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "Notification marked as read"
}
```

### 6.3 Mark All Notifications as Read
```
PUT /notifications/read-all
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "message": "All notifications marked as read"
}
```

### 6.4 Get Notification Preferences
```
GET /notifications/preferences
Authorization: Bearer <token>

Response: 200 OK
{
  "success": true,
  "data": {
    "email": {
      "partsRequestResponse": true,
      "newMessage": true,
      "subscriptionExpiring": true
    },
    "push": {
      "partsRequestResponse": false,
      "newMessage": true,
      "subscriptionExpiring": true
    }
  }
}
```

### 6.5 Update Notification Preferences
```
PUT /notifications/preferences
Authorization: Bearer <token>
Content-Type: application/json

Request Body:
{
  "email": {
    "partsRequestResponse": true,
    "newMessage": false
  },
  "push": {
    "partsRequestResponse": true,
    "newMessage": true
  }
}

Response: 200 OK
{
  "success": true,
  "data": { ... }
}
```

---

## Error Responses

All endpoints return errors in the following format:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {}
  }
}
```

### Common Error Codes
- `VALIDATION_ERROR`: Request validation failed
- `UNAUTHORIZED`: Authentication required
- `FORBIDDEN`: Insufficient permissions
- `NOT_FOUND`: Resource not found
- `CONFLICT`: Resource conflict (e.g., duplicate email)
- `RATE_LIMIT_EXCEEDED`: Too many requests
- `INTERNAL_ERROR`: Server error

### HTTP Status Codes
- `200 OK`: Successful GET, PUT requests
- `201 Created`: Successful POST requests
- `400 Bad Request`: Validation errors
- `401 Unauthorized`: Authentication required
- `403 Forbidden`: Insufficient permissions
- `404 Not Found`: Resource not found
- `409 Conflict`: Resource conflict
- `429 Too Many Requests`: Rate limit exceeded
- `500 Internal Server Error`: Server error
