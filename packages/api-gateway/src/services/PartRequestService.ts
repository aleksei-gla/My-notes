import { PartRequestRepository } from '@/repositories/PartRequestRepository';
import { NotificationRepository } from '@/repositories/NotificationRepository';
import { CreatePartRequestDto, PartRequestQuery } from '@/types';
import { NotFoundError, ForbiddenError } from '@/errors/AppError';
import { createPaginationResult } from '@/utils/pagination';
import { Logger } from '@/utils/logger';

export class PartRequestService {
  constructor(
    private partRequestRepository: PartRequestRepository,
    private notificationRepository: NotificationRepository
  ) {}

  async createPartRequest(userId: string, data: CreatePartRequestDto) {
    const request = await this.partRequestRepository.create(userId, data);

    // Send notifications to potential suppliers (async, don't await)
    this.notifyPotentialSuppliers(request.id).catch((error) => {
      Logger.error('Failed to notify suppliers', error);
    });

    return request;
  }

  async getPartRequest(id: string, userId?: string) {
    const request = await this.partRequestRepository.findById(id);
    if (!request) {
      throw new NotFoundError('Part request not found');
    }

    // Check if user has permission to view
    if (userId && request.userId !== userId) {
      // Allow viewing but don't show sensitive info
    }

    return request;
  }

  async listPartRequests(query: PartRequestQuery) {
    const result = await this.partRequestRepository.findMany(query);
    return createPaginationResult(
      result.data,
      result.total,
      result.page,
      result.limit
    );
  }

  async expireRequests(): Promise<number> {
    const expiredCount = await this.partRequestRepository.expireRequests();

    if (expiredCount > 0) {
      // Notify users about expired requests
      const expiringRequests = await this.partRequestRepository.findExpiringRequests();
      for (const request of expiringRequests) {
        await this.notificationRepository.create({
          receiverId: request.userId,
          type: 'REQUEST_EXPIRED',
          title: 'Part Request Expired',
          message: `Your part request "${request.title}" has expired.`,
          metadata: { requestId: request.id },
        });
      }
    }

    return expiredCount;
  }

  private async notifyPotentialSuppliers(requestId: string): Promise<void> {
    // This would query users based on requestTarget and send notifications
    // For now, it's a placeholder
    Logger.info(`Notifying suppliers about request ${requestId}`);
  }
}
