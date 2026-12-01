import { Request, Response, NextFunction } from 'express';
import { AnalyticsService } from './analytics.service';

export class AnalyticsController {
  public static async getSummary(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { startDate, endDate, month } = req.query as { startDate?: string; endDate?: string; month?: string };
      const summary = await AnalyticsService.getSummary(req.user!.userId, startDate, endDate, month || undefined);
      res.status(200).json({
        success: true,
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getTrends(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const period = (req.query.period as 'daily' | 'monthly') || 'daily';
      const month = (req.query.month as string) || undefined;
      const trends = await AnalyticsService.getTrends(req.user!.userId, period, month);
      res.status(200).json({
        success: true,
        data: trends,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async getPrediction(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const month = (req.query.month as string) || undefined;
      const prediction = await AnalyticsService.getPrediction(req.user!.userId, month);
      res.status(200).json({
        success: true,
        data: prediction,
      });
    } catch (error) {
      next(error);
    }
  }
}
