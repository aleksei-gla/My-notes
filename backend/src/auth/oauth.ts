import { OAuth2Client } from 'google-auth-library';
import axios from 'axios';
import { config } from '@/config';
import { Logger } from '@/utils/logger';

export interface OAuthUserInfo {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  picture?: string;
}

export class OAuthService {
  private googleClient: OAuth2Client;

  constructor() {
    this.googleClient = new OAuth2Client(
      config.oauth.google.clientId,
      config.oauth.google.clientSecret
    );
  }

  async verifyGoogleToken(token: string): Promise<OAuthUserInfo> {
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken: token,
        audience: config.oauth.google.clientId,
      });

      const payload = ticket.getPayload();
      if (!payload) {
        throw new Error('Invalid Google token');
      }

      return {
        id: payload.sub,
        email: payload.email!,
        firstName: payload.given_name,
        lastName: payload.family_name,
        picture: payload.picture,
      };
    } catch (error) {
      Logger.error('Google OAuth verification failed', error);
      throw new Error('Failed to verify Google token');
    }
  }

  async verifyFacebookToken(token: string): Promise<OAuthUserInfo> {
    try {
      const response = await axios.get(`https://graph.facebook.com/me`, {
        params: {
          access_token: token,
          fields: 'id,email,first_name,last_name,picture',
        },
      });

      const data = response.data;
      return {
        id: data.id,
        email: data.email,
        firstName: data.first_name,
        lastName: data.last_name,
        picture: data.picture?.data?.url,
      };
    } catch (error) {
      Logger.error('Facebook OAuth verification failed', error);
      throw new Error('Failed to verify Facebook token');
    }
  }
}

export const oauthService = new OAuthService();
