import { Response } from 'express';
import { AuthRequest } from '@/types';
import { services } from '@/services';
import { sendSuccess } from '@/utils/response';

export class UserController {
  async getProfile(req: AuthRequest, res: Response) {
    const profile = await services.user.getProfile(req.user!.id);
    return sendSuccess(res, profile);
  }

  async createPersonalProfile(req: AuthRequest, res: Response) {
    const profile = await services.user.createPersonalProfile(req.user!.id, req.body);
    return sendSuccess(res, profile, 'Personal profile created', 201);
  }

  async createCompanyProfile(req: AuthRequest, res: Response) {
    const profile = await services.user.createCompanyProfile(req.user!.id, req.body);
    return sendSuccess(res, profile, 'Company profile created', 201);
  }

  async updatePersonalProfile(req: AuthRequest, res: Response) {
    const profile = await services.user.updatePersonalProfile(req.user!.id, req.body);
    return sendSuccess(res, profile, 'Personal profile updated');
  }

  async updateCompanyProfile(req: AuthRequest, res: Response) {
    const profile = await services.user.updateCompanyProfile(req.user!.id, req.body);
    return sendSuccess(res, profile, 'Company profile updated');
  }
}

export const userController = new UserController();
