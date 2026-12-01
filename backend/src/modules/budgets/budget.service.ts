import { Types } from 'mongoose';
import { Budget, IBudget } from './budget.model';
import { Expense } from '../expenses/expense.model';
import { assertOwnership } from '../../utils/ownershipCheck';
import { AppError } from '../../utils/appError';
import { assertMonth, monthBounds } from '../../utils/month';

export class BudgetService {
  /**
   * With `month` (YYYY-MM): only budgets overlapping that month are returned and their spend is counted
   * inside that month, so Budgets agrees with Expenses/Wallet/Analytics for the same month.
   */
  public static async getBudgets(userId: string, month?: string) {
    const bounds = month ? monthBounds(assertMonth(month)) : undefined;
    const budgetFilter: Record<string, any> = { userId, isDeleted: false };
    if (bounds) {
      budgetFilter.startDate = { $lt: bounds.end };
      budgetFilter.endDate = { $gte: bounds.start };
    }
    const budgets = await Budget.find(budgetFilter)
      .populate('categoryId', 'name icon color type')
      .sort({ createdAt: -1 });

    // Calculate current spending against each budget
    const budgetsWithSpent = await Promise.all(
      budgets.map(async (budget) => {
        const endOfDay = new Date(budget.endDate);
        endOfDay.setUTCHours(23, 59, 59, 999);

        const from = bounds && bounds.start > budget.startDate ? bounds.start : budget.startDate;
        const dateFilter: Record<string, Date> = { $gte: from };
        if (bounds && bounds.end.getTime() - 1 < endOfDay.getTime()) dateFilter.$lt = bounds.end;
        else dateFilter.$lte = endOfDay;
        const filter: Record<string, any> = {
          userId: new Types.ObjectId(userId),
          isDeleted: false,
          date: dateFilter,
        };

        if (budget.categoryId) {
          const catId = (budget.categoryId as any)._id || budget.categoryId;
          filter.categoryId = new Types.ObjectId(catId.toString());
        }

        const aggregateResult = await Expense.aggregate([
          { $match: filter },
          {
            $lookup: {
              from: 'categories',
              localField: 'categoryId',
              foreignField: '_id',
              as: 'category',
            },
          },
          { $unwind: '$category' },
          { $match: { 'category.type': 'expense' } },
          { $group: { _id: null, totalSpent: { $sum: '$amount' } } },
        ]);

        const spent = aggregateResult.length > 0 ? aggregateResult[0].totalSpent : 0;
        const remaining = budget.amount - spent;
        const percentage = budget.amount > 0 ? Math.round((spent / budget.amount) * 100) : 0;

        return {
          ...budget.toObject(),
          spent,
          remaining,
          percentage,
        };
      })
    );

    return budgetsWithSpent;
  }

  public static async createBudget(userId: string, data: any): Promise<IBudget> {
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);

    if (endDate <= startDate) {
      throw new AppError('End date must be after start date', 400, 'INVALID_DATE_RANGE');
    }

    const budget = await Budget.create({
      userId,
      categoryId: data.categoryId || null,
      amount: data.amount,
      period: data.period || 'monthly',
      startDate,
      endDate,
    });

    return budget.populate('categoryId', 'name icon color type');
  }

  public static async updateBudget(budgetId: string, userId: string, data: any): Promise<IBudget> {
    const budget = await Budget.findOne({ _id: budgetId, isDeleted: false });
    if (!budget) {
      throw new AppError('Budget not found', 404, 'NOT_FOUND');
    }

    assertOwnership(budget.userId, userId, 'Budget');

    Object.assign(budget, data);
    if (data.startDate) budget.startDate = new Date(data.startDate);
    if (data.endDate) budget.endDate = new Date(data.endDate);

    await budget.save();
    return budget.populate('categoryId', 'name icon color type');
  }

  public static async deleteBudget(budgetId: string, userId: string): Promise<void> {
    const budget = await Budget.findOne({ _id: budgetId, isDeleted: false });
    if (!budget) {
      throw new AppError('Budget not found', 404, 'NOT_FOUND');
    }

    assertOwnership(budget.userId, userId, 'Budget');

    budget.isDeleted = true;
    await budget.save();
  }
}
