import { Request, Response, NextFunction } from 'express';
import { BudgetService } from './budget.service';

export class BudgetController {
  public static async getBudgets(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const budgets = await BudgetService.getBudgets(req.user!.userId, (req.query.month as string) || undefined);
      res.status(200).json({
        success: true,
        data: budgets,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async createBudget(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const budget = await BudgetService.createBudget(req.user!.userId, req.body);
      res.status(201).json({
        success: true,
        data: budget,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateBudget(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const budget = await BudgetService.updateBudget(id, req.user!.userId, req.body);
      res.status(200).json({
        success: true,
        data: budget,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async deleteBudget(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      await BudgetService.deleteBudget(id, req.user!.userId);
      res.status(200).json({
        success: true,
        data: { message: 'Budget deleted successfully' },
      });
    } catch (error) {
      next(error);
    }
  }
}
