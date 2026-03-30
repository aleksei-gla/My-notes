import { Router } from 'express';
import { notificationController } from '@/controllers/NotificationController';
import { authenticate } from '@/middleware/auth';
import { sanitize } from '@/middleware/sanitize';
import { validate, uuidValidation, paginationValidation } from '@/utils/validation';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  sanitize,
  validate(paginationValidation),
  notificationController.getNotifications.bind(notificationController)
);

router.get(
  '/:id',
  sanitize,
  validate([uuidValidation('id')]),
  notificationController.getNotification.bind(notificationController)
);

router.put(
  '/:id/read',
  sanitize,
  validate([uuidValidation('id')]),
  notificationController.markAsRead.bind(notificationController)
);

router.put('/read-all', sanitize, notificationController.markAllAsRead.bind(notificationController));

router.get('/unread/count', notificationController.getUnreadCount.bind(notificationController));

export default router;
