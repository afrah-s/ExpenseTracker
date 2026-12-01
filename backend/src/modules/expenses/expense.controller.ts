import { Request, Response, NextFunction } from 'express';
import { ExpenseService } from './expense.service';

export class ExpenseController {
  public static async getExpenses(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await ExpenseService.getExpenses(req.user!.userId, req.query as any);
      res.status(200).json({
        success: true,
        data: result.expenses,
        summary: result.summary,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async createExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const expense = await ExpenseService.createExpense(req.user!.userId, req.body);
      res.status(201).json({
        success: true,
        data: expense,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async updateExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      const expense = await ExpenseService.updateExpense(id, req.user!.userId, req.body);
      res.status(200).json({
        success: true,
        data: expense,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async deleteExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = req.params.id as string;
      await ExpenseService.deleteExpense(id, req.user!.userId);
      res.status(200).json({
        success: true,
        data: { message: 'Expense transaction deleted successfully' },
      });
    } catch (error) {
      next(error);
    }
  }
}
