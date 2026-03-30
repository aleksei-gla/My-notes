import { PrismaClient, PartRequest, RequestStatus } from '@prisma/client';
import { BaseRepository } from './BaseRepository';
import { CreatePartRequestDto, PartRequestQuery } from '@/types';
import { getSkip } from '@/utils/pagination';

export class PartRequestRepository extends BaseRepository {
  async create(userId: string, data: CreatePartRequestDto): Promise<PartRequest> {
    const { requestedParts, ...requestData } = data;
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 60); // 60 days expiration

    return this.prisma.partRequest.create({
      data: {
        ...requestData,
        userId,
        expiresAt,
        requestedParts: {
          create: requestedParts,
        },
      },
      include: {
        requestedParts: true,
        vehicle: true,
        user: {
          include: {
            personalProfile: true,
            companyProfile: true,
          },
        },
      },
    });
  }

  async findById(id: string): Promise<PartRequest | null> {
    return this.prisma.partRequest.findUnique({
      where: { id },
      include: {
        requestedParts: true,
        vehicle: true,
        supplierResponses: {
          include: {
            user: {
              include: {
                companyProfile: true,
                personalProfile: true,
              },
            },
            responseParts: true,
          },
        },
        user: {
          include: {
            personalProfile: true,
            companyProfile: true,
          },
        },
        attachments: true,
      },
    });
  }

  async findMany(query: PartRequestQuery) {
    const { page = 1, limit = 20, status, requestTarget, userId } = query;
    const skip = getSkip(page, limit);

    const where: any = {};
    if (status) where.status = status;
    if (requestTarget) where.requestTarget = requestTarget;
    if (userId) where.userId = userId;

    const [data, total] = await Promise.all([
      this.prisma.partRequest.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          requestedParts: true,
          vehicle: true,
          user: {
            include: {
              personalProfile: true,
              companyProfile: true,
            },
          },
          _count: {
            select: {
              supplierResponses: true,
            },
          },
        },
      }),
      this.prisma.partRequest.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async updateStatus(id: string, status: RequestStatus): Promise<PartRequest> {
    return this.prisma.partRequest.update({
      where: { id },
      data: { status },
    });
  }

  async findExpiringRequests(): Promise<PartRequest[]> {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    return this.prisma.partRequest.findMany({
      where: {
        status: RequestStatus.ACTIVE,
        expiresAt: {
          lte: tomorrow,
        },
      },
      include: {
        user: true,
      },
    });
  }

  async expireRequests(): Promise<number> {
    const result = await this.prisma.partRequest.updateMany({
      where: {
        status: RequestStatus.ACTIVE,
        expiresAt: {
          lte: new Date(),
        },
      },
      data: {
        status: RequestStatus.EXPIRED,
      },
    });
    return result.count;
  }
}
