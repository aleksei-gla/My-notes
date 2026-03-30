import { api } from './api';
import { AuthResponse, RegisterDto, LoginDto } from '@/types';

export const authService = {
  register: async (data: RegisterDto): Promise<AuthResponse> => {
    return api.post<AuthResponse>('/auth/register', data);
  },

  login: async (data: LoginDto): Promise<AuthResponse> => {
    return api.post<AuthResponse>('/auth/login', data);
  },

  verifyEmail: async (token: string): Promise<void> => {
    await api.get(`/auth/verify-email?token=${token}`);
  },

  refreshToken: async (refreshToken: string): Promise<{ accessToken: string }> => {
    return api.post('/auth/refresh-token', { refreshToken });
  },

  oauthLogin: async (provider: 'google' | 'facebook', accessToken: string): Promise<AuthResponse> => {
    return api.post<AuthResponse>(`/auth/oauth/${provider}`, { accessToken });
  },

  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  },
};
