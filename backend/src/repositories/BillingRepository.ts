import { PrismaClient, Subscription, Payment, LicenseKey, SubscriptionType, SubscriptionStatus } from '@prisma/client';
import { BaseRepository } from './BaseRepository';

export class BillingRepository extends BaseRepository {
  // Subscription methods
  async createSubscription(userId: string, data: {
    subscriptionType: SubscriptionType;
    currentPeriodStart: Date;
    currentPeriodEnd: Date;
    stripeSubscriptionId?: string;
    stripeCustomerId?: string;
  }): Promise<Subscription> {
    return this.prisma.subscription.create({
      data: {
        userId,
        ...data,
      },
    });
  }

  async findActiveSubscription(userId: string): Promise<Subscription | null> {
    return this.prisma.subscription.findFirst({
      where: {
        userId,
        status: SubscriptionStatus.ACTIVE,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateSubscription(id: string, data: Partial<Subscription>): Promise<Subscription> {
    return this.prisma.subscription.update({
      where: { id },
      data,
    });
  }

  async findExpiringSubscriptions(days: number = 7): Promise<Subscription[]> {
    const date = new Date();
    date.setDate(date.getDate() + days);

    return this.prisma.subscription.findMany({
      where: {
        status: SubscriptionStatus.ACTIVE,
        currentPeriodEnd: {
          lte: date,
        },
      },
      include: {
        user: true,
      },
    });
  }

  // Payment methods
  async createPayment(data: {
    userId: string;
    subscriptionId?: string;
    amount: number;
    currency: string;
    status: string;
    stripePaymentId?: string;
    stripeInvoiceId?: string;
    description?: string;
  }): Promise<Payment> {
    return this.prisma.payment.create({
      data,
    });
  }

  async findPaymentsByUserId(userId: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.payment.findMany({
        where: { userId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.payment.count({ where: { userId } }),
    ]);

    return { data, total, page, limit };
  }

  async updatePayment(id: string, data: Partial<Payment>): Promise<Payment> {
    return this.prisma.payment.update({
      where: { id },
      data,
    });
  }

  // License Key methods
  async createLicenseKey(data: {
    userId: string;
    subscriptionId?: string;
    key: string;
    expiresAt?: Date;
  }): Promise<LicenseKey> {
    return this.prisma.licenseKey.create({
      data,
    });
  }

  async findLicenseKeyByKey(key: string): Promise<LicenseKey | null> {
    return this.prisma.licenseKey.findUnique({
      where: { key },
      include: {
        subscription: true,
        user: true,
      },
    });
  }

  async findLicenseKeysByUserId(userId: string) {
    return this.prisma.licenseKey.findMany({
      where: { userId },
      include: {
        subscription: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateLicenseKey(id: string, data: Partial<LicenseKey>): Promise<LicenseKey> {
    return this.prisma.licenseKey.update({
      where: { id },
      data,
    });
  }
}
