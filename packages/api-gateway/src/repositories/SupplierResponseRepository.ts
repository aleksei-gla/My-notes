import { PrismaClient, SupplierResponse, ResponseStatus } from '@prisma/client';
import { BaseRepository } from './BaseRepository';
import { CreateSupplierResponseDto } from '@/types';

export class SupplierResponseRepository extends BaseRepository {
  async create(userId: string, data: CreateSupplierResponseDto): Promise<SupplierResponse> {
    const { responseParts, ...responseData } = data;

    return this.prisma.supplierResponse.create({
      data: {
        ...responseData,
        userId,
        responseParts: {
          create: responseParts,
        },
      },
      include: {
        responseParts: true,
        user: {
          include: {
            companyProfile: true,
            personalProfile: true,
          },
        },
        partRequest: {
          include: {
            user: true,
          },
        },
      },
    });
  }

  async findById(id: string): Promise<SupplierResponse | null> {
    return this.prisma.supplierResponse.findUnique({
      where: { id },
      include: {
        responseParts: true,
        user: {
          include: {
            companyProfile: true,
            personalProfile: true,
          },
        },
        partRequest: true,
        attachments: true,
      },
    });
  }

  async findByPartRequest(partRequestId: string) {
    return this.prisma.supplierResponse.findMany({
      where: { partRequestId },
      include: {
        responseParts: true,
        user: {
          include: {
            companyProfile: true,
            personalProfile: true,
          },
        },
      },
      orderBy: { respondedAt: 'desc' },
    });
  }

  async updateStatus(id: string, status: ResponseStatus): Promise<SupplierResponse> {
    return this.prisma.supplierResponse.update({
      where: { id },
      data: { status },
    });
  }

  async updatePrice(id: string, totalPrice: number, shippingCost?: number): Promise<SupplierResponse> {
    return this.prisma.supplierResponse.update({
      where: { id },
      data: {
        totalPrice,
        shippingCost,
      },
    });
  }

  async findByUserId(userId: string) {
    return this.prisma.supplierResponse.findMany({
      where: { userId },
      include: {
        partRequest: {
          include: {
            requestedParts: true,
          },
        },
        responseParts: true,
      },
      orderBy: { respondedAt: 'desc' },
    });
  }
}
