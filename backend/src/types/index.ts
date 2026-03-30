import { AccountType, RequestStatus, ResponseStatus, SubscriptionType, PaymentStatus } from '@prisma/client';

// User Types
export interface UserPayload {
  id: string;
  email: string;
  accountType: AccountType;
  emailVerified: boolean;
}

export interface RegisterDto {
  email: string;
  password: string;
  accountType: AccountType;
  firstName?: string;
  lastName?: string;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    accountType: AccountType;
    emailVerified: boolean;
  };
}

// Profile Types
export interface CreatePersonalProfileDto {
  firstName: string;
  lastName: string;
  phone?: string;
  dateOfBirth?: Date;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}

export interface CreateCompanyProfileDto {
  companyName: string;
  companyType: string;
  taxId?: string;
  registrationNumber?: string;
  website?: string;
  phone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
  abn?: string;
}

// Parts Request Types
export interface CreatePartRequestDto {
  vehicleId?: string;
  title: string;
  description?: string;
  requestTarget: string;
  urgency?: string;
  requestedParts: CreateRequestedPartDto[];
}

export interface CreateRequestedPartDto {
  partName: string;
  partNumber?: string;
  oemNumber?: string;
  condition?: string;
  quantity?: number;
  notes?: string;
}

export interface PartRequestQuery {
  status?: RequestStatus;
  requestTarget?: string;
  userId?: string;
  page?: number;
  limit?: number;
}

// Supplier Response Types
export interface CreateSupplierResponseDto {
  partRequestId: string;
  message?: string;
  totalPrice?: number;
  shippingCost?: number;
  estimatedDeliveryDays?: number;
  warranty?: string;
  notes?: string;
  responseParts: CreateResponsePartDto[];
}

export interface CreateResponsePartDto {
  requestedPartId?: string;
  partName: string;
  partNumber?: string;
  oemNumber?: string;
  condition: string;
  availabilityStatus: string;
  quantity: number;
  unitPrice: number;
  notes?: string;
}

export interface AvailabilityResponseDto {
  partRequestId: string;
  available: boolean;
  message?: string;
}

export interface PriceSubmissionDto {
  responseId: string;
  totalPrice: number;
  shippingCost?: number;
}

// Billing Types
export interface CreateSubscriptionDto {
  subscriptionType: SubscriptionType;
  paymentMethodId?: string;
}

export interface CreateLicenseKeyDto {
  subscriptionId: string;
  expiresAt?: Date;
}

export interface PaymentDto {
  amount: number;
  currency?: string;
  subscriptionId?: string;
  description?: string;
}

// Notification Types
export interface CreateNotificationDto {
  receiverId: string;
  senderId?: string;
  type: string;
  title: string;
  message: string;
  metadata?: Record<string, any>;
}

// Request/Response Types
export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

// Express Request Extension
export interface AuthRequest extends Express.Request {
  user?: UserPayload;
}
