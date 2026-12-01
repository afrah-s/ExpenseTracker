import { Request, Response, NextFunction } from 'express';
import { ExpenseService } from '../expenses/expense.service';

export class CategoryExpenseController {
  public static async getExpenses(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { categoryId } = req.params;
      const result = await ExpenseService.getExpenses(req.user!.userId, {
        ...(req.query as any),
        categoryId: String(categoryId),
      });
      res.status(200).json({
        success: true,
        data: result.expenses,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  public static async createExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { categoryId } = req.params;
      const expense = await ExpenseService.createExpense(req.user!.userId, {
        ...req.body,
        categoryId: String(categoryId),
      });
      res.status(201).json({ success: true, data: expense });
    } catch (error) {
      next(error);
    }
  }

  public static async updateExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const expense = await ExpenseService.updateExpense(String(id), req.user!.userId, req.body);
      res.status(200).json({ success: true, data: expense });
    } catch (error) {
      next(error);
    }
  }

  public static async deleteExpense(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      await ExpenseService.deleteExpense(String(id), req.user!.userId);
      res.status(200).json({ success: true, data: { message: 'Expense deleted' } });
    } catch (error) {
      next(error);
    }
  }
}
