import { repositories } from '@/repositories';
import { AuthService } from './AuthService';
import { UserService } from './UserService';
import { PartRequestService } from './PartRequestService';
import { SupplierResponseService } from './SupplierResponseService';
import { BillingService } from './BillingService';
import { NotificationService } from './NotificationService';

export const services = {
  auth: new AuthService(repositories.user),
  user: new UserService(repositories.user),
  partRequest: new PartRequestService(repositories.partRequest, repositories.notification),
  supplierResponse: new SupplierResponseService(
    repositories.supplierResponse,
    repositories.partRequest,
    repositories.notification
  ),
  billing: new BillingService(repositories.billing),
  notification: new NotificationService(repositories.notification),
};
