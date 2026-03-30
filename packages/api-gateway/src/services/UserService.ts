import { UserRepository } from '@/repositories/UserRepository';
import { CreatePersonalProfileDto, CreateCompanyProfileDto } from '@/types';
import { NotFoundError, ConflictError } from '@/errors/AppError';
import { abnLookupService } from '@/utils/abnLookup';

export class UserService {
  constructor(private userRepository: UserRepository) {}

  async getProfile(userId: string) {
    const user = await this.userRepository.getProfile(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }
    return user;
  }

  async createPersonalProfile(userId: string, data: CreatePersonalProfileDto) {
    // Check if profile already exists
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (user.personalProfile) {
      throw new ConflictError('Personal profile already exists');
    }

    return this.userRepository.createPersonalProfile(userId, data);
  }

  async createCompanyProfile(userId: string, data: CreateCompanyProfileDto) {
    // Check if profile already exists
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    if (user.companyProfile) {
      throw new ConflictError('Company profile already exists');
    }

    // Validate ABN if provided
    if (data.abn) {
      const isValid = abnLookupService.validateABN(data.abn);
      if (!isValid) {
        throw new Error('Invalid ABN format');
      }

      // Lookup ABN (placeholder)
      const abnData = await abnLookupService.lookupABN(data.abn);
      if (abnData) {
        // Populate company data from ABN lookup
        data.companyName = abnData.companyName;
        // Add other fields from lookup if needed
      }
    }

    return this.userRepository.createCompanyProfile(userId, data);
  }

  async updatePersonalProfile(userId: string, data: Partial<CreatePersonalProfileDto>) {
    const user = await this.userRepository.findById(userId);
    if (!user || !user.personalProfile) {
      throw new NotFoundError('Personal profile not found');
    }

    return this.userRepository.updatePersonalProfile(userId, data);
  }

  async updateCompanyProfile(userId: string, data: Partial<CreateCompanyProfileDto>) {
    const user = await this.userRepository.findById(userId);
    if (!user || !user.companyProfile) {
      throw new NotFoundError('Company profile not found');
    }

    // Validate ABN if provided
    if (data.abn) {
      const isValid = abnLookupService.validateABN(data.abn);
      if (!isValid) {
        throw new Error('Invalid ABN format');
      }
    }

    return this.userRepository.updateCompanyProfile(userId, data);
  }
}
