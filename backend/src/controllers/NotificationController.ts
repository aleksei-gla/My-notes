import { Response } from 'express';
import { AuthRequest } from '@/types';
import { services } from '@/services';
import { sendSuccess } from '@/utils/response';
import { getPaginationOptions } from '@/utils/pagination';

export class NotificationController {
  async getNotifications(req: AuthRequest, res: Response) {
    const pagination = getPaginationOptions(req);
    const unreadOnly = req.query.unreadOnly === 'true';
    const result = await services.notification.getNotifications(
      req.user!.id,
      pagination.page,
      pagination.limit,
      unreadOnly
    );
    return sendSuccess(res, result);
  }

  async getNotification(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const notification = await services.notification.getNotification(id, req.user!.id);
    return sendSuccess(res, notification);
  }

  async markAsRead(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const notification = await services.notification.markAsRead(id, req.user!.id);
    return sendSuccess(res, notification, 'Notification marked as read');
  }

  async markAllAsRead(req: AuthRequest, res: Response) {
    const count = await services.notification.markAllAsRead(req.user!.id);
    return sendSuccess(res, { count }, 'All notifications marked as read');
  }

  async getUnreadCount(req: AuthRequest, res: Response) {
    const count = await services.notification.getUnreadCount(req.user!.id);
    return sendSuccess(res, { count });
  }
}

export const notificationController = new NotificationController();
