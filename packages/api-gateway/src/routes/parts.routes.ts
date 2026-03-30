import { Router } from 'express';
import { partRequestController } from '@/controllers/PartRequestController';
import { authenticate, optionalAuth } from '@/middleware/auth';
import { sanitize } from '@/middleware/sanitize';
import { validate, uuidValidation, paginationValidation } from '@/utils/validation';
import { body } from 'express-validator';

const router = Router();

router.post(
  '/requests',
  authenticate,
  sanitize,
  validate([
    body('title').notEmpty().withMessage('Title is required'),
    body('requestedParts').isArray({ min: 1 }).withMessage('At least one part is required'),
    body('requestedParts.*.partName').notEmpty().withMessage('Part name is required'),
  ]),
  partRequestController.createPartRequest.bind(partRequestController)
);

router.get(
  '/requests',
  optionalAuth,
  sanitize,
  validate(paginationValidation),
  partRequestController.listPartRequests.bind(partRequestController)
);

router.get(
  '/requests/:id',
  optionalAuth,
  sanitize,
  validate([uuidValidation('id')]),
  partRequestController.getPartRequest.bind(partRequestController)
);

router.post(
  '/requests/expire',
  authenticate,
  partRequestController.expireRequests.bind(partRequestController)
);

export default router;
