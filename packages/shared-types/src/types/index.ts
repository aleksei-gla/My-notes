// Shared types between backend and frontend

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

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
