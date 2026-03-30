import { AccountType } from '@prisma/client';
import { UserRepository } from '@/repositories/UserRepository';
import { passwordService } from '@/auth/password';
import { jwtService } from '@/auth/jwt';
import { oauthService } from '@/auth/oauth';
import { emailService } from '@/utils/email';
import { tokenService } from '@/auth/tokens';
import { RegisterDto, LoginDto, AuthResponse, UserPayload } from '@/types';
import { ConflictError, UnauthorizedError, NotFoundError } from '@/errors/AppError';
import { Logger } from '@/utils/logger';

export class AuthService {
  constructor(private userRepository: UserRepository) {}

  async register(data: RegisterDto): Promise<AuthResponse> {
    // Check if user already exists
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new ConflictError('User with this email already exists');
    }

    // Hash password
    const passwordHash = await passwordService.hashPassword(data.password);

    // Create user
    const user = await this.userRepository.create({
      email: data.email,
      passwordHash,
      accountType: data.accountType,
    });

    // Generate email verification token
    const verificationToken = await tokenService.createEmailVerificationToken(user.id);

    // Send verification email
    try {
      await emailService.sendVerificationEmail(user.email, verificationToken);
    } catch (error) {
      Logger.error('Failed to send verification email', error);
      // Don't fail registration if email fails
    }

    // Generate tokens
    const payload: UserPayload = {
      id: user.id,
      email: user.email,
      accountType: user.accountType,
      emailVerified: user.emailVerified,
    };

    const accessToken = jwtService.generateAccessToken(payload);
    const refreshToken = jwtService.generateRefreshToken(payload);

    return {
      accessToken,
      refreshToken,
      user: payload,
    };
  }

  async login(data: LoginDto): Promise<AuthResponse> {
    // Find user
    const user = await this.userRepository.findByEmail(data.email);
    if (!user) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Check password
    if (!user.passwordHash) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const isValidPassword = await passwordService.comparePassword(
      data.password,
      user.passwordHash
    );

    if (!isValidPassword) {
      throw new UnauthorizedError('Invalid email or password');
    }

    // Update last login
    await this.userRepository.updateLastLogin(user.id);

    // Generate tokens
    const payload: UserPayload = {
      id: user.id,
      email: user.email,
      accountType: user.accountType,
      emailVerified: user.emailVerified,
    };

    const accessToken = jwtService.generateAccessToken(payload);
    const refreshToken = jwtService.generateRefreshToken(payload);

    return {
      accessToken,
      refreshToken,
      user: payload,
    };
  }

  async verifyEmail(token: string): Promise<void> {
    const userId = await tokenService.verifyEmailVerificationToken(token);
    if (!userId) {
      throw new UnauthorizedError('Invalid or expired verification token');
    }

    await this.userRepository.updateEmailVerification(userId, true);
  }

  async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    const payload = jwtService.verifyRefreshToken(refreshToken);
    const user = await this.userRepository.findById(payload.id);

    if (!user) {
      throw new UnauthorizedError('User not found');
    }

    const newPayload: UserPayload = {
      id: user.id,
      email: user.email,
      accountType: user.accountType,
      emailVerified: user.emailVerified,
    };

    return {
      accessToken: jwtService.generateAccessToken(newPayload),
    };
  }

  async oauthLogin(provider: 'google' | 'facebook', accessToken: string): Promise<AuthResponse> {
    let oauthUser;

    if (provider === 'google') {
      oauthUser = await oauthService.verifyGoogleToken(accessToken);
    } else {
      oauthUser = await oauthService.verifyFacebookToken(accessToken);
    }

    if (!oauthUser.email) {
      throw new UnauthorizedError('Email not provided by OAuth provider');
    }

    // Find or create user
    let user = await this.userRepository.findByEmail(oauthUser.email);

    if (!user) {
      // Create new user
      user = await this.userRepository.create({
        email: oauthUser.email,
        passwordHash: '', // OAuth users don't have passwords
        accountType: AccountType.INDIVIDUAL,
      });

      // Mark email as verified for OAuth users
      await this.userRepository.updateEmailVerification(user.id, true);

      // Create personal profile if name provided
      if (oauthUser.firstName || oauthUser.lastName) {
        await this.userRepository.createPersonalProfile(user.id, {
          firstName: oauthUser.firstName || '',
          lastName: oauthUser.lastName || '',
        });
      }
    } else {
      // Update last login
      await this.userRepository.updateLastLogin(user.id);
    }

    const payload: UserPayload = {
      id: user.id,
      email: user.email,
      accountType: user.accountType,
      emailVerified: user.emailVerified,
    };

    const jwtAccessToken = jwtService.generateAccessToken(payload);
    const jwtRefreshToken = jwtService.generateRefreshToken(payload);

    return {
      accessToken: jwtAccessToken,
      refreshToken: jwtRefreshToken,
      user: payload,
    };
  }
}
