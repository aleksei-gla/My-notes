import { Router } from 'express';
import { supplierResponseController } from '@/controllers/SupplierResponseController';
import { authenticate } from '@/middleware/auth';
import { sanitize } from '@/middleware/sanitize';
import { validate, uuidValidation } from '@/utils/validation';
import { body } from 'express-validator';

const router = Router();

router.use(authenticate);

router.post(
  '/responses',
  sanitize,
  validate([
    body('partRequestId').isUUID().withMessage('Invalid part request ID'),
    body('responseParts').isArray({ min: 1 }).withMessage('At least one response part is required'),
  ]),
  supplierResponseController.createResponse.bind(supplierResponseController)
);

router.post(
  '/responses/availability',
  sanitize,
  validate([
    body('partRequestId').isUUID().withMessage('Invalid part request ID'),
    body('available').isBoolean().withMessage('Available must be a boolean'),
  ]),
  supplierResponseController.respondAvailability.bind(supplierResponseController)
);

router.post(
  '/responses/price',
  sanitize,
  validate([
    body('responseId').isUUID().withMessage('Invalid response ID'),
    body('totalPrice').isFloat({ min: 0 }).withMessage('Total price must be a positive number'),
  ]),
  supplierResponseController.submitPrice.bind(supplierResponseController)
);

router.get(
  '/responses/:id',
  sanitize,
  validate([uuidValidation('id')]),
  supplierResponseController.getResponse.bind(supplierResponseController)
);

router.get(
  '/responses/request/:requestId',
  sanitize,
  validate([uuidValidation('requestId')]),
  supplierResponseController.getResponsesByRequest.bind(supplierResponseController)
);

router.get('/responses', supplierResponseController.getMyResponses.bind(supplierResponseController));

export default router;
