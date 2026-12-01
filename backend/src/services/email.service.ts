import nodemailer from 'nodemailer';
import { env } from '../config/env';
import logger from '../utils/logger';

const createTransporter = () => {
  if (env.SMTP_HOST && env.SMTP_USER) {
    return nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      auth: {
        user: env.SMTP_USER,
        pass: env.SMTP_PASS,
      },
    });
  }
  return nodemailer.createTransport({
    // Development fallback transport: log to console
    streamTransport: true,
    newline: 'unix',
    buffer: true,
  });
};

export class EmailService {
  private static transporter = createTransporter();

  public static async sendVerificationEmail(to: string, token: string): Promise<void> {
    const url = `${env.CLIENT_URL}/verify-email?token=${token}`;
    const message = {
      from: env.EMAIL_FROM,
      to,
      subject: 'Verify Your Spendtracker Account',
      html: `<p>Welcome to Spendtracker! Please verify your email by clicking below:</p><p><a href="${url}">${url}</a></p>`,
    };

    try {
      await this.transporter.sendMail(message);
      logger.info(`Verification email dispatched to ${to}`);
    } catch (err) {
      logger.error(`Failed to send verification email to ${to}:`, err);
    }
  }

  public static async sendPasswordResetEmail(to: string, token: string): Promise<void> {
    const url = `${env.CLIENT_URL}/reset-password?token=${token}`;
    const message = {
      from: env.EMAIL_FROM,
      to,
      subject: 'Reset Your Spendtracker Password',
      html: `<p>You requested a password reset. Click below to set a new password:</p><p><a href="${url}">${url}</a></p>`,
    };

    try {
      await this.transporter.sendMail(message);
      logger.info(`Password reset email dispatched to ${to}`);
    } catch (err) {
      logger.error(`Failed to send password reset email to ${to}:`, err);
    }
  }
}
