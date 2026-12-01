import { Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { setRefreshCookie, clearRefreshCookie } from '../../utils/cookies';
import { AppError } from '../../utils/appError';

export class AuthController {
  public static async signup(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await AuthService.signup(req.body);
      res.status(201).json({
        success: true,
        data: {
          message: 'Account created successfully. Please check your email to verify your account.',
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            isEmailVerified: user.isEmailVerified,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async login(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { user, accessToken, refreshToken } = await AuthService.login(req.body);
      setRefreshCookie(res, refreshToken);

      res.status(200).json({
        success: true,
        data: {
          accessToken,
          user: {
            id: user._id,
            name: user.name,
            email: user.email,
            isEmailVerified: user.isEmailVerified,
            currency: user.currency,
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async refresh(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const refreshToken = req.cookies?.refreshToken;
      if (!refreshToken) {
        throw new AppError('Refresh token cookie missing', 401, 'UNAUTHORIZED');
      }

      const { accessToken, refreshToken: newRefreshToken } = await AuthService.refresh(refreshToken);
      setRefreshCookie(res, newRefreshToken);

      res.status(200).json({
        success: true,
        data: { accessToken },
      });
    } catch (error) {
      clearRefreshCookie(res);
      next(error);
    }
  }

  public static async logout(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      if (req.user?.userId) {
        await AuthService.logout(req.user.userId);
      }
      clearRefreshCookie(res);
      res.status(200).json({
        success: true,
        data: { message: 'Logged out successfully' },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async verifyEmail(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await AuthService.verifyEmail(req.body.token);
      res.status(200).json({
        success: true,
        data: { message: 'Email address verified successfully. You may now log in.' },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async forgotPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await AuthService.forgotPassword(req.body.email);
      res.status(200).json({
        success: true,
        data: { message: 'If an account exists for that email, a password reset link has been sent.' },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async resetPassword(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await AuthService.resetPassword(req.body.token, req.body.newPassword);
      res.status(200).json({
        success: true,
        data: { message: 'Password has been reset successfully. Please log in with your new password.' },
      });
    } catch (error) {
      next(error);
    }
  }
}
