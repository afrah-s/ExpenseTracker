import bcrypt from 'bcryptjs';
import { User, IUser } from '../users/user.model';
import { Category } from '../categories/category.model';
import { COLLEGE_PRESETS } from '../categories/presets';
import { AppError } from '../../utils/appError';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../../utils/jwt';
import { generateRandomToken, hashToken, timingSafeCompare } from '../../utils/tokenCompare';
import { EmailService } from '../../services/email.service';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_TIME_MS = 15 * 60 * 1000; // 15 minutes

export class AuthService {
  public static async signup(data: { name: string; email: string; password: string }) {
    const existingUser = await User.findOne({ email: data.email, isDeleted: false });
    if (existingUser) {
      throw new AppError('Email address is already registered', 400, 'EMAIL_EXISTS');
    }

    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash(data.password, salt);

    const { rawToken, hashedToken } = generateRandomToken();
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24h

    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash,
      verificationTokenHash: hashedToken,
      verificationTokenExpiresAt: expiresAt,
    });

    // Seed college presets for new user
    const userPresets = COLLEGE_PRESETS.map((preset) => ({
      userId: user._id,
      ...preset,
      isCollegePreset: true,
    }));
    await Category.insertMany(userPresets);

    await EmailService.sendVerificationEmail(user.email, rawToken);

    return user;
  }

  public static async login(data: { email: string; password: string }) {
    const user = await User.findOne({ email: data.email, isDeleted: false }).select('+passwordHash +refreshTokenHash');

    if (!user) {
      // Generic error to prevent email enumeration
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    // Check account lockout
    if (user.lockUntil && user.lockUntil > new Date()) {
      const remainingMinutes = Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000);
      throw new AppError(
        `Account locked due to consecutive failed attempts. Try again in ${remainingMinutes} minutes.`,
        423,
        'ACCOUNT_LOCKED'
      );
    }

    const isMatch = await bcrypt.compare(data.password, user.passwordHash);

    if (!isMatch) {
      user.failedLoginAttempts += 1;
      if (user.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
        user.lockUntil = new Date(Date.now() + LOCK_TIME_MS);
      }
      await user.save();
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS');
    }

    // Reset login attempts on successful authentication
    user.failedLoginAttempts = 0;
    user.lockUntil = undefined;

    const payload = {
      userId: user._id.toString(),
      email: user.email,
      isEmailVerified: user.isEmailVerified,
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    user.refreshTokenHash = hashToken(refreshToken);
    await user.save();

    return { user, accessToken, refreshToken };
  }

  public static async refresh(refreshToken: string) {
    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError('Invalid or expired refresh token', 401, 'UNAUTHORIZED');
    }

    const user = await User.findOne({ _id: payload.userId, isDeleted: false }).select('+refreshTokenHash');
    if (!user || !user.refreshTokenHash) {
      throw new AppError('Refresh token revoked or user not found', 401, 'UNAUTHORIZED');
    }

    const incomingHash = hashToken(refreshToken);

    // Theft detection: if hashes do not match, token reuse detected -> invalidate stored token
    if (!timingSafeCompare(incomingHash, user.refreshTokenHash)) {
      user.refreshTokenHash = undefined;
      await user.save();
      throw new AppError('Security alert: Refresh token reuse detected. Please log in again.', 401, 'TOKEN_REUSE');
    }

    // Token Rotation: Generate new token pair
    const newPayload = {
      userId: user._id.toString(),
      email: user.email,
      isEmailVerified: user.isEmailVerified,
    };

    const newAccessToken = signAccessToken(newPayload);
    const newRefreshToken = signRefreshToken(newPayload);

    user.refreshTokenHash = hashToken(newRefreshToken);
    await user.save();

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
  }

  public static async logout(userId: string) {
    await User.updateOne({ _id: userId }, { $unset: { refreshTokenHash: 1 } });
  }

  public static async verifyEmail(rawToken: string) {
    const hashed = hashToken(rawToken);
    const user = await User.findOne({
      verificationTokenHash: hashed,
      verificationTokenExpiresAt: { $gt: new Date() },
      isDeleted: false,
    }).select('+verificationTokenHash');

    if (!user) {
      throw new AppError('Verification token is invalid or has expired', 400, 'INVALID_TOKEN');
    }

    user.isEmailVerified = true;
    user.verificationTokenHash = undefined;
    user.verificationTokenExpiresAt = undefined;
    await user.save();

    return user;
  }

  public static async forgotPassword(email: string) {
    const user = await User.findOne({ email, isDeleted: false });
    if (!user) {
      // Do not reveal email absence
      return;
    }

    const { rawToken, hashedToken } = generateRandomToken();
    user.passwordResetTokenHash = hashedToken;
    user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1h
    await user.save();

    await EmailService.sendPasswordResetEmail(user.email, rawToken);
  }

  public static async resetPassword(rawToken: string, newPassword: string) {
    const hashed = hashToken(rawToken);
    const user = await User.findOne({
      passwordResetTokenHash: hashed,
      passwordResetExpiresAt: { $gt: new Date() },
      isDeleted: false,
    }).select('+passwordResetTokenHash');

    if (!user) {
      throw new AppError('Reset token is invalid or has expired', 400, 'INVALID_TOKEN');
    }

    const salt = await bcrypt.genSalt(12);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    user.passwordResetTokenHash = undefined;
    user.passwordResetExpiresAt = undefined;
    user.refreshTokenHash = undefined; // Force re-login on all devices
    await user.save();
  }
}
