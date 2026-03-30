import { Request, Response } from 'express';
import { services } from '@/services';
import { RegisterDto, LoginDto } from '@/types';
import { sendSuccess } from '@/utils/response';

export class AuthController {
  async register(req: Request, res: Response) {
    const data: RegisterDto = req.body;
    const result = await services.auth.register(data);
    return sendSuccess(res, result, 'Registration successful', 201);
  }

  async login(req: Request, res: Response) {
    const data: LoginDto = req.body;
    const result = await services.auth.login(data);
    return sendSuccess(res, result, 'Login successful');
  }

  async verifyEmail(req: Request, res: Response) {
    const { token } = req.query;
    await services.auth.verifyEmail(token as string);
    return sendSuccess(res, null, 'Email verified successfully');
  }

  async refreshToken(req: Request, res: Response) {
    const { refreshToken } = req.body;
    const result = await services.auth.refreshToken(refreshToken);
    return sendSuccess(res, result);
  }

  async oauthLogin(req: Request, res: Response) {
    const { provider } = req.params;
    const { accessToken } = req.body;

    if (provider !== 'google' && provider !== 'facebook') {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_PROVIDER', message: 'Invalid OAuth provider' },
      });
    }

    const result = await services.auth.oauthLogin(provider, accessToken);
    return sendSuccess(res, result, 'OAuth login successful');
  }
}

export const authController = new AuthController();
