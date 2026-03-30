import nodemailer from 'nodemailer';
import { config } from '@/config';
import { Logger } from './logger';

class EmailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: config.email.smtp.host,
      port: config.email.smtp.port,
      secure: config.email.smtp.port === 465,
      auth: {
        user: config.email.smtp.user,
        pass: config.email.smtp.password,
      },
    });
  }

  async sendEmail(to: string, subject: string, html: string, text?: string): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: `"${config.email.fromName}" <${config.email.from}>`,
        to,
        subject,
        text,
        html,
      });
      Logger.info(`Email sent to ${to}`);
    } catch (error) {
      Logger.error('Failed to send email', error);
      throw error;
    }
  }

  async sendVerificationEmail(email: string, token: string): Promise<void> {
    const verificationUrl = `${config.cors.origin}/verify-email?token=${token}`;
    const html = `
      <h2>Verify Your Email</h2>
      <p>Please click the link below to verify your email address:</p>
      <a href="${verificationUrl}">Verify Email</a>
      <p>Or copy this link: ${verificationUrl}</p>
      <p>This link will expire in 24 hours.</p>
    `;
    await this.sendEmail(email, 'Verify Your Email - ZipParts', html);
  }

  async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const resetUrl = `${config.cors.origin}/reset-password?token=${token}`;
    const html = `
      <h2>Reset Your Password</h2>
      <p>Please click the link below to reset your password:</p>
      <a href="${resetUrl}">Reset Password</a>
      <p>Or copy this link: ${resetUrl}</p>
      <p>This link will expire in 1 hour.</p>
    `;
    await this.sendEmail(email, 'Reset Your Password - ZipParts', html);
  }

  async sendNotificationEmail(email: string, title: string, message: string): Promise<void> {
    const html = `
      <h2>${title}</h2>
      <p>${message}</p>
    `;
    await this.sendEmail(email, title, html);
  }
}

export const emailService = new EmailService();
