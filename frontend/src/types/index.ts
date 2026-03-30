export enum AccountType {
  INDIVIDUAL = 'INDIVIDUAL',
  WRECKER = 'WRECKER',
  PARTS_SHOP = 'PARTS_SHOP',
  MECHANIC = 'MECHANIC',
  REPAIR_SHOP = 'REPAIR_SHOP',
}

export interface User {
  id: string;
  email: string;
  accountType: AccountType;
  emailVerified: boolean;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface PersonalProfile {
  id: string;
  userId: string;
  firstName: string;
  lastName: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  zipCode?: string;
  country?: string;
}

export interface CompanyProfile {
  id: string;
  userId: string;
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
}

export interface PartRequest {
  id: string;
  userId: string;
  vehicleId?: string;
  title: string;
  description?: string;
  requestTarget: string;
  status: string;
  urgency: string;
  expiresAt: string;
  createdAt: string;
  requestedParts: RequestedPart[];
  vehicle?: Vehicle;
  user?: User;
  supplierResponses?: SupplierResponse[];
}

export interface RequestedPart {
  id: string;
  partRequestId: string;
  partName: string;
  partNumber?: string;
  oemNumber?: string;
  condition: string;
  quantity: number;
}

export interface SupplierResponse {
  id: string;
  partRequestId: string;
  userId: string;
  message?: string;
  status: string;
  totalPrice?: number;
  shippingCost?: number;
  respondedAt: string;
  responseParts: ResponsePart[];
  user?: User;
}

export interface ResponsePart {
  id: string;
  supplierResponseId: string;
  partName: string;
  partNumber?: string;
  condition: string;
  availabilityStatus: string;
  quantity: number;
  unitPrice: number;
}

export interface Vehicle {
  id: string;
  userId: string;
  make: string;
  model: string;
  year: number;
  vin?: string;
  licensePlate?: string;
}

export interface Subscription {
  id: string;
  userId: string;
  subscriptionType: string;
  status: string;
  currentPeriodStart: string;
  currentPeriodEnd: string;
}

export interface Notification {
  id: string;
  receiverId: string;
  senderId?: string;
  type: string;
  title: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
