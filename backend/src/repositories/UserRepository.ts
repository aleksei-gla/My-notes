import { PrismaClient, User, AccountType } from '@prisma/client';
import { BaseRepository } from './BaseRepository';
import { CreatePersonalProfileDto, CreateCompanyProfileDto } from '@/types';

export class UserRepository extends BaseRepository {
  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { id },
      include: {
        personalProfile: true,
        companyProfile: true,
      },
    });
  }

  async create(data: {
    email: string;
    passwordHash: string;
    accountType: AccountType;
  }): Promise<User> {
    return this.prisma.user.create({
      data,
    });
  }

  async updateEmailVerification(userId: string, verified: boolean): Promise<User> {
    return this.prisma.user.update({
      where: { id: userId },
      data: { emailVerified: verified },
    });
  }

  async updateLastLogin(userId: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { lastLoginAt: new Date() },
    });
  }

  async createPersonalProfile(userId: string, data: CreatePersonalProfileDto) {
    return this.prisma.personalProfile.create({
      data: {
        userId,
        ...data,
      },
    });
  }

  async createCompanyProfile(userId: string, data: CreateCompanyProfileDto) {
    return this.prisma.companyProfile.create({
      data: {
        userId,
        ...data,
      },
    });
  }

  async updatePersonalProfile(userId: string, data: Partial<CreatePersonalProfileDto>) {
    return this.prisma.personalProfile.update({
      where: { userId },
      data,
    });
  }

  async updateCompanyProfile(userId: string, data: Partial<CreateCompanyProfileDto>) {
    return this.prisma.companyProfile.update({
      where: { userId },
      data,
    });
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        personalProfile: true,
        companyProfile: true,
      },
    });
    return user;
  }
}
