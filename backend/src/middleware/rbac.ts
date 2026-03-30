import { Response, NextFunction } from 'express';
import { AuthRequest } from '@/types';
import { AccountType } from '@prisma/client';
import { ForbiddenError } from '@/errors/AppError';
import { sendError } from '@/utils/response';

export const requireAccountType = (...allowedTypes: AccountType[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
    }

    if (!allowedTypes.includes(req.user.accountType)) {
      return sendError(res, 'Insufficient permissions', 403, 'FORBIDDEN');
    }

    next();
  };
};

export const requireEmailVerified = (req: AuthRequest, res: Response, next: NextFunction) => {
  if (!req.user) {
    return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
  }

  if (!req.user.emailVerified) {
    return sendError(res, 'Email verification required', 403, 'EMAIL_NOT_VERIFIED');
  }

  next();
};
