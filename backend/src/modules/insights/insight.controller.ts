import { Request, Response, NextFunction } from 'express';
import { InsightService } from './insight.service';

export class InsightController {
  public static async getInsights(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const insights = await InsightService.getUserInsights(req.user!.userId);
      res.status(200).json({
        success: true,
        data: insights,
      });
    } catch (error) {
      next(error);
    }
  }
}
