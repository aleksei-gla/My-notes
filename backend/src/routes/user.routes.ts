import { Router } from 'express';
import { userController } from '@/controllers/UserController';
import { authenticate } from '@/middleware/auth';
import { sanitize } from '@/middleware/sanitize';
import { validate } from '@/utils/validation';
import { body } from 'express-validator';

const router = Router();

router.use(authenticate);

router.get('/me', userController.getProfile.bind(userController));

router.post(
  '/profile/personal',
  sanitize,
  validate([
    body('firstName').notEmpty().withMessage('First name is required'),
    body('lastName').notEmpty().withMessage('Last name is required'),
  ]),
  userController.createPersonalProfile.bind(userController)
);

router.post(
  '/profile/company',
  sanitize,
  validate([
    body('companyName').notEmpty().withMessage('Company name is required'),
    body('companyType').notEmpty().withMessage('Company type is required'),
  ]),
  userController.createCompanyProfile.bind(userController)
);

router.put('/profile/personal', sanitize, userController.updatePersonalProfile.bind(userController));

router.put('/profile/company', sanitize, userController.updateCompanyProfile.bind(userController));

export default router;
