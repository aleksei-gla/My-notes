import { Response } from 'express';
import { AuthRequest } from '@/types';
import { services } from '@/services';
import { sendSuccess } from '@/utils/response';

export class SupplierResponseController {
  async createResponse(req: AuthRequest, res: Response) {
    const response = await services.supplierResponse.createResponse(req.user!.id, req.body);
    return sendSuccess(res, response, 'Response created', 201);
  }

  async respondAvailability(req: AuthRequest, res: Response) {
    const response = await services.supplierResponse.respondAvailability(req.user!.id, req.body);
    return sendSuccess(res, response, 'Availability response created', 201);
  }

  async submitPrice(req: AuthRequest, res: Response) {
    const response = await services.supplierResponse.submitPrice(req.user!.id, req.body);
    return sendSuccess(res, response, 'Price submitted');
  }

  async getResponse(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const response = await services.supplierResponse.getResponse(id, req.user?.id);
    return sendSuccess(res, response);
  }

  async getResponsesByRequest(req: AuthRequest, res: Response) {
    const { requestId } = req.params;
    const responses = await services.supplierResponse.getResponsesByRequest(requestId, req.user!.id);
    return sendSuccess(res, responses);
  }

  async getMyResponses(req: AuthRequest, res: Response) {
    const responses = await services.supplierResponse.getMyResponses(req.user!.id);
    return sendSuccess(res, responses);
  }
}

export const supplierResponseController = new SupplierResponseController();
