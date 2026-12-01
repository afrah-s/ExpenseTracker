import { Types } from 'mongoose';
import { assertMonth, buildDateFilter, daysInMonth, monthBounds, monthKey } from '../../utils/month';
import { sumByCategoryType } from '../../utils/transactionTotals';
import { Expense } from '../expenses/expense.model';
import { Budget } from '../budgets/budget.model';

export class AnalyticsService {
  /**
   * `month` (YYYY-MM) wins; otherwise explicit start/end; otherwise the whole current month.
   * Ranges are [start, end) so a month always covers every day in it — including days after today —
   * which keeps these totals identical to Wallet, Expenses and Budgets.
   */
  private static resolveRange(opts: { month?: string; startDate?: string; endDate?: string }) {
    if (opts.month) return { ...monthBounds(assertMonth(opts.month)), month: opts.month };
    if (opts.startDate || opts.endDate) {
      const f = buildDateFilter({ startDate: opts.startDate, endDate: opts.endDate })!;
      const start = f.$gte ?? new Date(0);
      const end = f.$lt ?? (f.$lte ? new Date(f.$lte.getTime() + 1) : new Date(8.64e15));
      return { start, end, month: undefined };
    }
    const month = monthKey();
    return { ...monthBounds(month), month };
  }

  public static async getSummary(userId: string, startDate?: string, endDate?: string, month?: string) {
    const { start, end, month: resolvedMonth } = this.resolveRange({ month, startDate, endDate });

    const totals = await sumByCategoryType(userId, { start, end });
    const totalExpense = totals.expense;
    const totalIncome = totals.income;

    const netSavings = totalIncome - totalExpense;

    // Get active total budget (or sum all active budgets if no overall budget exists)
    const activeBudget = await Budget.findOne({
      userId,
      categoryId: null,
      isDeleted: false,
      startDate: { $lt: end },
      endDate: { $gte: start },
    });

    let budgetAmount = activeBudget ? activeBudget.amount : 0;
    let budgetPeriod: string | null = activeBudget ? activeBudget.period : null;

    if (!activeBudget) {
      const categoryBudgets = await Budget.find({
        userId,
        isDeleted: false,
        startDate: { $lt: end },
        endDate: { $gte: start },
      });
      if (categoryBudgets.length > 0) {
        budgetAmount = categoryBudgets.reduce((sum, b) => sum + b.amount, 0);
        budgetPeriod = categoryBudgets[0].period;
      }
    }

    const budgetUtilization = budgetAmount > 0 ? Math.round((totalExpense / budgetAmount) * 100) : 0;

    return {
      month: resolvedMonth ?? null,
      period: { startDate: start, endDate: new Date(end.getTime() - 1) },
      totalExpense,
      totalIncome,
      netSavings,
      activeBudget: budgetAmount > 0 ? { amount: budgetAmount, period: budgetPeriod } : null,
      budgetUtilizationPercentage: budgetUtilization,
    };
  }

  public static async getTrends(userId: string, period: 'daily' | 'monthly' = 'daily', month: string = monthKey()) {
    assertMonth(month);
    const { start: monthStart, end: monthEnd } = monthBounds(month);
    const year = Number(month.slice(0, 4));
    // daily: every day of the selected month; monthly: the whole calendar year of the selected month.
    const startDate = period === 'daily' ? monthStart : new Date(Date.UTC(year, 0, 1));
    const endDate = period === 'daily' ? monthEnd : new Date(Date.UTC(year + 1, 0, 1));
    const dateFormat = period === 'daily' ? '%Y-%m-%d' : '%Y-%m';

    const match = { userId: new Types.ObjectId(userId), isDeleted: false, date: { $gte: startDate, $lt: endDate } };
    const lookup = { $lookup: { from: 'categories', localField: 'categoryId', foreignField: '_id', as: 'category' } };

    const [trends, breakdown] = await Promise.all([
      Expense.aggregate([
        { $match: match },
        lookup,
        { $unwind: '$category' },
        { $group: { _id: { date: { $dateToString: { format: dateFormat, date: '$date', timezone: 'UTC' } }, type: '$category.type' }, total: { $sum: '$amount' } } },
        { $sort: { '_id.date': 1 } },
      ]),
      Expense.aggregate([
        // The category breakdown always describes the selected month, like the summary does.
        { $match: { ...match, date: { $gte: monthStart, $lt: monthEnd } } },
        lookup,
        { $unwind: '$category' },
        { $match: { 'category.type': 'expense' } },
        { $group: { _id: '$category.name', category: { $first: '$category.name' }, color: { $first: '$category.color' }, amount: { $sum: '$amount' } } },
        { $sort: { amount: -1 } },
      ]),
    ]);

    return {
      month,
      trends: trends
        .filter((item) => item._id.type === 'expense')
        .map((item) => ({ date: item._id.date, type: item._id.type, amount: item.total, total: item.total })),
      breakdown: breakdown.map((b) => ({ category: b.category, amount: b.amount, color: b.color || '#F97F0D' })),
    };
  }

  public static async getPrediction(userId: string, month: string = monthKey()) {
    assertMonth(month);
    const now = new Date();
    const { start, end } = monthBounds(month);
    const totalDaysInMonth = daysInMonth(month);
    // Days elapsed: today's date for the current month, the whole month for a past one, 1 for a future one.
    const daysElapsed = now >= end ? totalDaysInMonth : now < start ? 1 : Math.max(1, now.getUTCDate());

    // Same totals as the summary/Wallet/Expenses: the full month, not "up to now".
    const { expense: spentSoFar } = await sumByCategoryType(userId, { start, end });
    const dailyAverage = spentSoFar / daysElapsed;
    const projectedTotalSpend = Math.round(dailyAverage * totalDaysInMonth);

    const activeBudget = await Budget.findOne({
      userId,
      categoryId: null,
      isDeleted: false,
      period: 'monthly',
      startDate: { $lt: end },
      endDate: { $gte: start },
    });

    const isProjectedToExceedBudget = activeBudget ? projectedTotalSpend > activeBudget.amount : false;
    const projectedExceedAmount = activeBudget && isProjectedToExceedBudget ? projectedTotalSpend - activeBudget.amount : 0;

    return {
      month,
      daysElapsed,
      totalDaysInMonth,
      spentSoFar,
      dailyAverage: Math.round(dailyAverage),
      projectedTotalSpend,
      monthlyBudget: activeBudget ? activeBudget.amount : null,
      isProjectedToExceedBudget,
      projectedExceedAmount,
    };
  }
}
