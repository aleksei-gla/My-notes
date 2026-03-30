import { BillingRepository } from '@/repositories/BillingRepository';
import { SubscriptionType, SubscriptionStatus, PaymentStatus } from '@prisma/client';
import { CreateSubscriptionDto, CreateLicenseKeyDto, PaymentDto } from '@/types';
import { NotFoundError, ConflictError } from '@/errors/AppError';
import { v4 as uuidv4 } from 'uuid';
import Stripe from 'stripe';
import { config } from '@/config';

const stripe = config.stripe.secretKey ? new Stripe(config.stripe.secretKey) : null;

export class BillingService {
  constructor(private billingRepository: BillingRepository) {}

  async getSubscriptionPlans() {
    // Return predefined subscription plans
    return [
      {
        id: 'free',
        name: 'Free',
        subscriptionType: SubscriptionType.FREE,
        price: 0,
        features: ['5 parts requests per month', 'Basic support'],
      },
      {
        id: 'basic',
        name: 'Basic',
        subscriptionType: SubscriptionType.BASIC,
        price: 9.99,
        features: ['20 parts requests per month', 'Email support'],
      },
      {
        id: 'professional',
        name: 'Professional',
        subscriptionType: SubscriptionType.PROFESSIONAL,
        price: 49.99,
        features: ['Unlimited parts requests', 'Priority support', 'Analytics dashboard'],
      },
      {
        id: 'enterprise',
        name: 'Enterprise',
        subscriptionType: SubscriptionType.ENTERPRISE,
        price: 199.99,
        features: ['Unlimited everything', 'Dedicated support', 'Custom integrations', 'License keys'],
      },
    ];
  }

  async createSubscription(userId: string, data: CreateSubscriptionDto) {
    // Check for existing active subscription
    const existing = await this.billingRepository.findActiveSubscription(userId);
    if (existing) {
      throw new ConflictError('User already has an active subscription');
    }

    const now = new Date();
    const periodEnd = new Date();
    periodEnd.setMonth(periodEnd.getMonth() + 1); // 1 month subscription

    // Create Stripe subscription if payment method provided
    let stripeSubscriptionId: string | undefined;
    let stripeCustomerId: string | undefined;

    if (data.paymentMethodId && stripe) {
      // Create or get Stripe customer
      // Create subscription
      // This is simplified - implement full Stripe integration
    }

    return this.billingRepository.createSubscription(userId, {
      subscriptionType: data.subscriptionType,
      currentPeriodStart: now,
      currentPeriodEnd: periodEnd,
      stripeSubscriptionId,
      stripeCustomerId,
    });
  }

  async getCurrentSubscription(userId: string) {
    const subscription = await this.billingRepository.findActiveSubscription(userId);
    if (!subscription) {
      throw new NotFoundError('No active subscription found');
    }
    return subscription;
  }

  async cancelSubscription(userId: string) {
    const subscription = await this.billingRepository.findActiveSubscription(userId);
    if (!subscription) {
      throw new NotFoundError('No active subscription found');
    }

    // Cancel Stripe subscription if exists
    if (subscription.stripeSubscriptionId && stripe) {
      await stripe.subscriptions.cancel(subscription.stripeSubscriptionId);
    }

    return this.billingRepository.updateSubscription(subscription.id, {
      status: SubscriptionStatus.CANCELLED,
      cancelAtPeriodEnd: true,
      cancelledAt: new Date(),
    });
  }

  async createLicenseKey(userId: string, data: CreateLicenseKeyDto) {
    const subscription = await this.billingRepository.findActiveSubscription(userId);
    if (!subscription) {
      throw new NotFoundError('No active subscription found');
    }

    if (subscription.subscriptionType !== SubscriptionType.ENTERPRISE) {
      throw new ForbiddenError('License keys are only available for Enterprise subscriptions');
    }

    const key = `ZP-${uuidv4().toUpperCase()}`;
    return this.billingRepository.createLicenseKey({
      userId,
      subscriptionId: data.subscriptionId || subscription.id,
      key,
      expiresAt: data.expiresAt,
    });
  }

  async getLicenseKeys(userId: string) {
    return this.billingRepository.findLicenseKeysByUserId(userId);
  }

  async validateLicenseKey(key: string) {
    const licenseKey = await this.billingRepository.findLicenseKeyByKey(key);
    if (!licenseKey) {
      return { valid: false };
    }

    if (!licenseKey.isActive) {
      return { valid: false, reason: 'License key is inactive' };
    }

    if (licenseKey.expiresAt && licenseKey.expiresAt < new Date()) {
      return { valid: false, reason: 'License key has expired' };
    }

    return {
      valid: true,
      licenseKey: {
        id: licenseKey.id,
        userId: licenseKey.userId,
        expiresAt: licenseKey.expiresAt,
      },
    };
  }

  async createPayment(userId: string, data: PaymentDto) {
    // Process payment with Stripe
    let stripePaymentId: string | undefined;
    let stripeInvoiceId: string | undefined;

    if (stripe) {
      // Create payment intent or charge
      // This is simplified - implement full Stripe integration
    }

    return this.billingRepository.createPayment({
      userId,
      subscriptionId: data.subscriptionId,
      amount: data.amount,
      currency: data.currency || 'USD',
      status: PaymentStatus.COMPLETED,
      stripePaymentId,
      stripeInvoiceId,
      description: data.description,
    });
  }

  async getPaymentHistory(userId: string, page: number = 1, limit: number = 20) {
    return this.billingRepository.findPaymentsByUserId(userId, page, limit);
  }

  async getExpiringSubscriptions(days: number = 7) {
    return this.billingRepository.findExpiringSubscriptions(days);
  }
}
