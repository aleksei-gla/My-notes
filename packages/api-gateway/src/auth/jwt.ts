import jwt from 'jsonwebtoken';
import { config } from '@/config';
import { UserPayload } from '@/types';

export class JWTService {
  generateAccessToken(payload: UserPayload): string {
    return jwt.sign(payload, config.jwt.secret, {
      expiresIn: config.jwt.expiresIn,
    });
  }

  generateRefreshToken(payload: UserPayload): string {
    return jwt.sign(payload, config.jwt.refreshSecret, {
      expiresIn: config.jwt.refreshExpiresIn,
    });
  }

  verifyAccessToken(token: string): UserPayload {
    try {
      return jwt.verify(token, config.jwt.secret) as UserPayload;
    } catch (error) {
      throw new Error('Invalid or expired access token');
    }
  }

  verifyRefreshToken(token: string): UserPayload {
    try {
      return jwt.verify(token, config.jwt.refreshSecret) as UserPayload;
    } catch (error) {
      throw new Error('Invalid or expired refresh token');
    }
  }

  decodeToken(token: string): UserPayload | null {
    try {
      return jwt.decode(token) as UserPayload;
    } catch (error) {
      return null;
    }
  }
}

export const jwtService = new JWTService();
