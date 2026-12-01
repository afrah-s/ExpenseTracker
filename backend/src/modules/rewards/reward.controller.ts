import { Request, Response, NextFunction } from 'express';
import { RewardService } from './reward.service';

export class RewardController {
  public static async getStreak(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const status = await RewardService.getStreakStatus(req.user!.userId);
      res.status(200).json({
        success: true,
        data: status,
      });
    } catch (error) {
      next(error);
    }
  }
}
