import { Response } from 'express';
import { AuthRequest } from '@/types';
import { services } from '@/services';
import { sendSuccess } from '@/utils/response';
import { getPaginationOptions } from '@/utils/pagination';

export class PartRequestController {
  async createPartRequest(req: AuthRequest, res: Response) {
    const request = await services.partRequest.createPartRequest(req.user!.id, req.body);
    return sendSuccess(res, request, 'Part request created', 201);
  }

  async getPartRequest(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const request = await services.partRequest.getPartRequest(id, req.user?.id);
    return sendSuccess(res, request);
  }

  async listPartRequests(req: AuthRequest, res: Response) {
    const pagination = getPaginationOptions(req);
    const result = await services.partRequest.listPartRequests({
      ...req.query,
      ...pagination,
    });
    return sendSuccess(res, result);
  }

  async expireRequests(req: AuthRequest, res: Response) {
    const count = await services.partRequest.expireRequests();
    return sendSuccess(res, { expiredCount: count }, 'Requests expired');
  }
}

export const partRequestController = new PartRequestController();
