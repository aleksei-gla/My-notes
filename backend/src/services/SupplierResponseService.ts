import { SupplierResponseRepository } from '@/repositories/SupplierResponseRepository';
import { PartRequestRepository } from '@/repositories/PartRequestRepository';
import { NotificationRepository } from '@/repositories/NotificationRepository';
import { CreateSupplierResponseDto, AvailabilityResponseDto, PriceSubmissionDto } from '@/types';
import { NotFoundError, ForbiddenError, ConflictError } from '@/errors/AppError';
import { ResponseStatus } from '@prisma/client';

export class SupplierResponseService {
  constructor(
    private supplierResponseRepository: SupplierResponseRepository,
    private partRequestRepository: PartRequestRepository,
    private notificationRepository: NotificationRepository
  ) {}

  async createResponse(userId: string, data: CreateSupplierResponseDto) {
    // Verify part request exists and is active
    const partRequest = await this.partRequestRepository.findById(data.partRequestId);
    if (!partRequest) {
      throw new NotFoundError('Part request not found');
    }

    if (partRequest.status !== 'ACTIVE') {
      throw new ForbiddenError('Cannot respond to inactive part request');
    }

    // Check if user already responded
    const existingResponses = await this.supplierResponseRepository.findByPartRequest(data.partRequestId);
    const hasExistingResponse = existingResponses.some(r => r.userId === userId);
    if (hasExistingResponse) {
      throw new ConflictError('You have already responded to this request');
    }

    // Create response
    const response = await this.supplierResponseRepository.create(userId, data);

    // Notify requestor
    await this.notificationRepository.create({
      receiverId: partRequest.userId,
      senderId: userId,
      type: 'PARTS_REQUEST_RESPONSE',
      title: 'New Response to Your Part Request',
      message: `You have received a new response to your part request "${partRequest.title}".`,
      metadata: {
        requestId: partRequest.id,
        responseId: response.id,
      },
    });

    return response;
  }

  async respondAvailability(userId: string, data: AvailabilityResponseDto) {
    const partRequest = await this.partRequestRepository.findById(data.partRequestId);
    if (!partRequest) {
      throw new NotFoundError('Part request not found');
    }

    // Create a simple availability response
    const response = await this.supplierResponseRepository.create(userId, {
      partRequestId: data.partRequestId,
      message: data.message || (data.available ? 'Part is available' : 'Part is not available'),
      responseParts: [], // Empty for availability-only responses
    });

    return response;
  }

  async submitPrice(userId: string, data: PriceSubmissionDto) {
    const response = await this.supplierResponseRepository.findById(data.responseId);
    if (!response) {
      throw new NotFoundError('Response not found');
    }

    if (response.userId !== userId) {
      throw new ForbiddenError('You can only update your own responses');
    }

    return this.supplierResponseRepository.updatePrice(
      data.responseId,
      data.totalPrice,
      data.shippingCost
    );
  }

  async getResponse(id: string, userId?: string) {
    const response = await this.supplierResponseRepository.findById(id);
    if (!response) {
      throw new NotFoundError('Response not found');
    }

    // Check permissions
    if (userId) {
      const partRequest = await this.partRequestRepository.findById(response.partRequestId);
      if (partRequest && partRequest.userId !== userId && response.userId !== userId) {
        throw new ForbiddenError('Access denied');
      }
    }

    return response;
  }

  async getResponsesByRequest(partRequestId: string, userId: string) {
    const partRequest = await this.partRequestRepository.findById(partRequestId);
    if (!partRequest) {
      throw new NotFoundError('Part request not found');
    }

    // Only requestor can see responses
    if (partRequest.userId !== userId) {
      throw new ForbiddenError('Access denied');
    }

    return this.supplierResponseRepository.findByPartRequest(partRequestId);
  }

  async getMyResponses(userId: string) {
    return this.supplierResponseRepository.findByUserId(userId);
  }
}
