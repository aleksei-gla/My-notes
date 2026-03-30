import { Response } from 'express';
import { AuthRequest } from '@/types';
import { services } from '@/services';
import { sendSuccess } from '@/utils/response';
import { getPaginationOptions } from '@/utils/pagination';

export class BillingController {
  async getSubscriptionPlans(req: AuthRequest, res: Response) {
    const plans = await services.billing.getSubscriptionPlans();
    return sendSuccess(res, { plans });
  }

  async createSubscription(req: AuthRequest, res: Response) {
    const subscription = await services.billing.createSubscription(req.user!.id, req.body);
    return sendSuccess(res, subscription, 'Subscription created', 201);
  }

  async getCurrentSubscription(req: AuthRequest, res: Response) {
    const subscription = await services.billing.getCurrentSubscription(req.user!.id);
    return sendSuccess(res, subscription);
  }

  async cancelSubscription(req: AuthRequest, res: Response) {
    const subscription = await services.billing.cancelSubscription(req.user!.id);
    return sendSuccess(res, subscription, 'Subscription cancelled');
  }

  async createLicenseKey(req: AuthRequest, res: Response) {
    const licenseKey = await services.billing.createLicenseKey(req.user!.id, req.body);
    return sendSuccess(res, licenseKey, 'License key created', 201);
  }

  async getLicenseKeys(req: AuthRequest, res: Response) {
    const licenseKeys = await services.billing.getLicenseKeys(req.user!.id);
    return sendSuccess(res, licenseKeys);
  }

  async validateLicenseKey(req: AuthRequest, res: Response) {
    const { key } = req.body;
    const result = await services.billing.validateLicenseKey(key);
    return sendSuccess(res, result);
  }

  async createPayment(req: AuthRequest, res: Response) {
    const payment = await services.billing.createPayment(req.user!.id, req.body);
    return sendSuccess(res, payment, 'Payment created', 201);
  }

  async getPaymentHistory(req: AuthRequest, res: Response) {
    const pagination = getPaginationOptions(req);
    const result = await services.billing.getPaymentHistory(req.user!.id, pagination.page, pagination.limit);
    return sendSuccess(res, result);
  }
}

export const billingController = new BillingController();
