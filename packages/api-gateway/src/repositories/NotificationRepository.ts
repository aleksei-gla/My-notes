import { PrismaClient, Notification, NotificationStatus } from '@prisma/client';
import { BaseRepository } from './BaseRepository';
import { CreateNotificationDto } from '@/types';
import { getSkip } from '@/utils/pagination';

export class NotificationRepository extends BaseRepository {
  async create(data: CreateNotificationDto): Promise<Notification> {
    return this.prisma.notification.create({
      data,
    });
  }

  async findById(id: string): Promise<Notification | null> {
    return this.prisma.notification.findUnique({
      where: { id },
    });
  }

  async findByReceiverId(receiverId: string, page: number = 1, limit: number = 20, unreadOnly: boolean = false) {
    const skip = getSkip(page, limit);
    const where: any = { receiverId };
    if (unreadOnly) {
      where.status = NotificationStatus.UNREAD;
    }

    const [data, total] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.notification.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async markAsRead(id: string): Promise<Notification> {
    return this.prisma.notification.update({
      where: { id },
      data: {
        status: NotificationStatus.READ,
        readAt: new Date(),
      },
    });
  }

  async markAllAsRead(receiverId: string): Promise<number> {
    const result = await this.prisma.notification.updateMany({
      where: {
        receiverId,
        status: NotificationStatus.UNREAD,
      },
      data: {
        status: NotificationStatus.READ,
        readAt: new Date(),
      },
    });
    return result.count;
  }

  async getUnreadCount(receiverId: string): Promise<number> {
    return this.prisma.notification.count({
      where: {
        receiverId,
        status: NotificationStatus.UNREAD,
      },
    });
  }
}
