import { Router } from 'express';
import { authController } from '@/controllers/AuthController';
import { validate, emailValidation, passwordValidation } from '@/utils/validation';
import { authRateLimiter } from '@/middleware/rateLimit';
import { sanitize } from '@/middleware/sanitize';

const router = Router();

router.post(
  '/register',
  authRateLimiter,
  sanitize,
  validate([
    emailValidation,
    passwordValidation,
    // Add more validations as needed
  ]),
  authController.register.bind(authController)
);

router.post(
  '/login',
  authRateLimiter,
  sanitize,
  validate([emailValidation]),
  authController.login.bind(authController)
);

router.get('/verify-email', authController.verifyEmail.bind(authController));

router.post('/refresh-token', sanitize, authController.refreshToken.bind(authController));

router.post('/oauth/:provider', sanitize, authController.oauthLogin.bind(authController));

export default router;
