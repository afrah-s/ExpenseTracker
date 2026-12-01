import { Request, Response, NextFunction } from 'express';
import { UserService } from './user.service';
import { clearRefreshCookie } from '../../utils/cookies';

export class UserController {
  public static async getProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await UserService.getUserById(req.user!.userId);
      res.status(200).json({
        success: true,
        data: {
          id: user._id,
          name: user.name,
          email: user.email,
          isEmailVerified: user.isEmailVerified,
          currency: user.currency,
          saveStreak: user.saveStreak,
          createdAt: user.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateProfile(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const user = await UserService.updateUserProfile(req.user!.userId, req.body);
      res.status(200).json({
        success: true,
        data: {
          id: user._id,
          name: user.name,
          email: user.email,
          currency: user.currency,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  public static async deleteAccount(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      await UserService.softDeleteAccount(req.user!.userId);
      clearRefreshCookie(res);
      res.status(200).json({
        success: true,
        data: { message: 'Account successfully deleted' },
      });
    } catch (error) {
      next(error);
    }
  }
}
