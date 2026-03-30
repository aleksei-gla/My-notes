import { Router } from 'express';
import { billingController } from '@/controllers/BillingController';
import { authenticate } from '@/middleware/auth';
import { sanitize } from '@/middleware/sanitize';
import { validate, paginationValidation } from '@/utils/validation';
import { body } from 'express-validator';

const router = Router();

router.get('/plans', authenticate, billingController.getSubscriptionPlans.bind(billingController));

router.post(
  '/subscribe',
  authenticate,
  sanitize,
  validate([
    body('subscriptionType').notEmpty().withMessage('Subscription type is required'),
  ]),
  billingController.createSubscription.bind(billingController)
);

router.get('/subscription', authenticate, billingController.getCurrentSubscription.bind(billingController));

router.post('/subscription/cancel', authenticate, billingController.cancelSubscription.bind(billingController));

router.post(
  '/license-keys',
  authenticate,
  sanitize,
  billingController.createLicenseKey.bind(billingController)
);

router.get('/license-keys', authenticate, billingController.getLicenseKeys.bind(billingController));

router.post(
  '/license-keys/validate',
  authenticate,
  sanitize,
  validate([body('key').notEmpty().withMessage('License key is required')]),
  billingController.validateLicenseKey.bind(billingController)
);

router.post(
  '/payments',
  authenticate,
  sanitize,
  validate([
    body('amount').isFloat({ min: 0 }).withMessage('Amount must be a positive number'),
  ]),
  billingController.createPayment.bind(billingController)
);

router.get(
  '/payments',
  authenticate,
  sanitize,
  validate(paginationValidation),
  billingController.getPaymentHistory.bind(billingController)
);

export default router;
