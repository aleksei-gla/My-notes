import { PrismaClient } from '@prisma/client';
import { UserRepository } from './UserRepository';
import { PartRequestRepository } from './PartRequestRepository';
import { SupplierResponseRepository } from './SupplierResponseRepository';
import { BillingRepository } from './BillingRepository';
import { NotificationRepository } from './NotificationRepository';

const prisma = new PrismaClient();

export const repositories = {
  user: new UserRepository(prisma),
  partRequest: new PartRequestRepository(prisma),
  supplierResponse: new SupplierResponseRepository(prisma),
  billing: new BillingRepository(prisma),
  notification: new NotificationRepository(prisma),
};

export { prisma };
