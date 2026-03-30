import { Request, Response, NextFunction } from 'express';
import { AppError } from '@/errors/AppError';
import { Logger } from '@/utils/logger';
import { sendError } from '@/utils/response';

export const errorHandler = (
  err: Error | AppError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode, err.code);
  }

  Logger.error('Unhandled error', err);
  return sendError(res, 'Internal server error', 500, 'INTERNAL_ERROR');
};
