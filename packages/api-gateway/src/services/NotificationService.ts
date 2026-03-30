import { NotificationRepository } from '@/repositories/NotificationRepository';
import { CreateNotificationDto } from '@/types';
import { NotFoundError } from '@/errors/AppError';
import { emailService } from '@/utils/email';
import { createPaginationResult } from '@/utils/pagination';

export class NotificationService {
  constructor(private notificationRepository: NotificationRepository) {}

  async createNotification(data: CreateNotificationDto) {
    const notification = await this.notificationRepository.create(data);

    // Send email notification if user has email notifications enabled
    // This is simplified - check user preferences in production
    if (data.type === 'PARTS_REQUEST_RESPONSE' || data.type === 'NEW_MESSAGE') {
      // Get user email and send notification
      // emailService.sendNotificationEmail(userEmail, data.title, data.message)
      //   .catch(error => Logger.error('Failed to send email notification', error));
    }

    return notification;
  }

  async getNotifications(userId: string, page: number = 1, limit: number = 20, unreadOnly: boolean = false) {
    const result = await this.notificationRepository.findByReceiverId(userId, page, limit, unreadOnly);
    return createPaginationResult(result.data, result.total, result.page, result.limit);
  }

  async getNotification(id: string, userId: string) {
    const notification = await this.notificationRepository.findById(id);
    if (!notification) {
      throw new NotFoundError('Notification not found');
    }

    if (notification.receiverId !== userId) {
      throw new NotFoundError('Notification not found');
    }

    return notification;
  }

  async markAsRead(id: string, userId: string) {
    const notification = await this.getNotification(id, userId);
    return this.notificationRepository.markAsRead(id);
  }

  async markAllAsRead(userId: string) {
    return this.notificationRepository.markAllAsRead(userId);
  }

  async getUnreadCount(userId: string) {
    return this.notificationRepository.getUnreadCount(userId);
  }
}
