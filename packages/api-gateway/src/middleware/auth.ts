import { Response, NextFunction } from 'express';
import { AuthRequest, UserPayload } from '@/types';
import { jwtService } from '@/auth/jwt';
import { UnauthorizedError } from '@/errors/AppError';
import { sendError } from '@/utils/response';

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 'Authentication required', 401, 'UNAUTHORIZED');
    }

    const token = authHeader.substring(7);
    const payload = jwtService.verifyAccessToken(token);

    req.user = payload;
    next();
  } catch (error) {
    return sendError(res, 'Invalid or expired token', 401, 'UNAUTHORIZED');
  }
};

export const optionalAuth = (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const payload = jwtService.verifyAccessToken(token);
      req.user = payload;
    }
    next();
  } catch (error) {
    // Continue without authentication
    next();
  }
};
