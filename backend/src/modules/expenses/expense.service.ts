import { Expense, IExpense } from './expense.model';
import { Category } from '../categories/category.model';
import { User } from '../users/user.model';
import { RewardEvent } from '../rewards/reward.model';
import { assertOwnership } from '../../utils/ownershipCheck';
import { AppError } from '../../utils/appError';
import { emitToUser } from '../../sockets';
import { WalletService } from '../wallet/wallet.service';
import { addUtcDays, buildDateFilter, dateKey, monthBounds, monthKey } from '../../utils/month';
import { sumByCategoryType } from '../../utils/transactionTotals';
import { withWalletMonthLock } from '../wallet/walletMonthLock';

export class ExpenseService {
  public static async getExpenses(
    userId: string,
    query: {
      page: number;
      limit: number;
      categoryId?: string;
      month?: string;
      startDate?: string;
      endDate?: string;
      paymentMethod?: string;
      search?: string;
    }
  ) {
    const filter: Record<string, any> = { userId, isDeleted: false };

    if (query.categoryId) {
      filter.categoryId = query.categoryId;
    }

    if (query.paymentMethod) {
      filter.paymentMethod = query.paymentMethod;
    }

    const dateFilter = buildDateFilter({ month: query.month, startDate: query.startDate, endDate: query.endDate });
    if (dateFilter) filter.date = dateFilter;

    if (query.search) {
      filter.description = { $regex: query.search, $options: 'i' };
    }

    const skip = (query.page - 1) * query.limit;

    const [expenses, total] = await Promise.all([
      Expense.find(filter)
        .populate('categoryId', 'name icon color type')
        .sort({ date: -1 })
        .skip(skip)
        .limit(query.limit),
      Expense.countDocuments(filter),
    ]);

    // Totals cover the whole filtered month (not just this page) and use the same aggregation as Wallet/Analytics.
    const totals = query.month ? await sumByCategoryType(userId, monthBounds(query.month)) : undefined;

    return {
      expenses,
      summary: totals ? { month: query.month, totalExpense: totals.expense, totalIncome: totals.income } : undefined,
      pagination: {
        page: query.page,
        limit: query.limit,
        total,
        pages: Math.ceil(total / query.limit),
      },
    };
  }

  public static async createExpense(
    userId: string,
    data: {
      categoryId: string;
      amount: number;
      currency?: string;
      description?: string;
      date?: string | Date;
      paymentMethod?: 'cash' | 'upi' | 'card' | 'bank_transfer' | 'other';
    }
  ): Promise<IExpense> {
    const category = await Category.findOne({
      _id: data.categoryId,
      $or: [{ userId }, { isCollegePreset: true }],
      isDeleted: false,
    });

    if (!category) {
      throw new AppError('Invalid category ID', 400, 'INVALID_CATEGORY');
    }

    const expenseDate = data.date ? new Date(data.date) : new Date();
    return withWalletMonthLock(userId, monthKey(expenseDate), async () => {
      // Serialize the balance check and insert with month finalization in this server process.
      await this.assertWalletAllows(userId, expenseDate, { type: category.type as 'expense' | 'income', amount: data.amount });

      const expense = await Expense.create({
        userId,
        categoryId: data.categoryId,
        amount: data.amount,
        currency: data.currency || 'INR',
        description: data.description,
        date: expenseDate,
        month: monthKey(expenseDate),
        paymentMethod: data.paymentMethod || 'upi',
      });

      const populated = await expense.populate('categoryId', 'name icon color type');

      // Update user's daily logging streak
      await this.updateSaveStreak(userId);

      // Emit realtime socket update to user room
      emitToUser(userId, 'expense:created', populated);

      return populated;
    });
  }

  /**
   * Wallet rules for changing the month containing `date`:
   *  - a finalized month accepts no new/changed/removed transactions (reopen it first);
   *  - adding an expense needs a confirmed allowance;
   *  - nothing may push the month's Wallet balance below zero.
   * `add` is the transaction being added to the month, `remove` the one being taken out (edit/delete).
   */
  private static async assertWalletAllows(
    userId: string,
    date: Date,
    add: { type: 'expense' | 'income'; amount: number } | null,
    remove?: { type: 'expense' | 'income'; amount: number }
  ): Promise<void> {
    const wallet = await WalletService.get(userId, monthKey(date));
    if (wallet.finalized) throw new AppError('This month is finalized and cannot accept transaction changes. Reopen it first.', 409, 'WALLET_MONTH_FINALIZED');
    if (add?.type === 'expense' && !remove && !wallet.allowanceConfirmed) throw new AppError('Confirm your monthly wallet allowance before recording expenses', 400, 'WALLET_ALLOWANCE_REQUIRED');
    const effect = (t: { type: 'expense' | 'income'; amount: number }) => (t.type === 'income' ? t.amount : -t.amount);
    const delta = (add ? effect(add) : 0) - (remove ? effect(remove) : 0);
    if (delta < 0 && wallet.walletBalance + delta < 0) {
      throw new AppError(add?.type === 'expense' ? 'Expense exceeds your available wallet balance' : 'This change would leave your wallet balance negative', 400, 'INSUFFICIENT_WALLET_BALANCE');
    }
  }

  private static async updateSaveStreak(userId: string): Promise<void> {
    const user = await User.findById(userId);
    if (!user) return;

    const today = new Date();
    const todayKey = dateKey(today);
    const lastKey = user.lastStreakUpdate ? dateKey(user.lastStreakUpdate) : null;

    if (lastKey === todayKey && user.saveStreak > 0) {
      return; // Already logged today
    }

    const yesterdayKey = dateKey(addUtcDays(today, -1));

    const newStreak = lastKey === yesterdayKey ? user.saveStreak + 1 : 1;
    user.saveStreak = newStreak;
    user.lastStreakUpdate = today;
    await user.save();

    await RewardEvent.create({
      userId,
      eventType: 'streak_increment',
      streakCount: newStreak,
      message: newStreak === 1 ? 'Started a new saving streak!' : `Reached a ${newStreak}-day logging streak!`,
    });
  }

  public static async updateExpense(
    expenseId: string,
    userId: string,
    data: Partial<IExpense>
  ): Promise<IExpense> {
    const expense = await Expense.findOne({ _id: expenseId, isDeleted: false });
    if (!expense) {
      throw new AppError('Expense transaction not found', 404, 'NOT_FOUND');
    }

    assertOwnership(expense.userId, userId, 'Expense');

    let newCategory = null as Awaited<ReturnType<typeof Category.findOne>>;
    if (data.categoryId) {
      newCategory = await Category.findOne({
        _id: data.categoryId,
        $or: [{ userId }, { isCollegePreset: true }],
        isDeleted: false,
      });
      if (!newCategory) {
        throw new AppError('Invalid category ID', 400, 'INVALID_CATEGORY');
      }
    }

    // Wallet guard: the edit removes the old transaction from its month and adds the new one to its (maybe different) month.
    const oldCategory = await Category.findById(expense.categoryId);
    const oldTx = { type: (oldCategory?.type ?? 'expense') as 'expense' | 'income', amount: expense.amount };
    const newDate = data.date ? new Date(data.date) : expense.date;
    const newTx = { type: (newCategory?.type ?? oldTx.type) as 'expense' | 'income', amount: data.amount ?? expense.amount };
    if (monthKey(newDate) === monthKey(expense.date)) {
      await this.assertWalletAllows(userId, newDate, newTx, oldTx);
    } else {
      await this.assertWalletAllows(userId, expense.date, null, oldTx);
      await this.assertWalletAllows(userId, newDate, newTx);
    }

    Object.assign(expense, data);
    expense.month = monthKey(newDate);
    await expense.save();

    const populated = await expense.populate('categoryId', 'name icon color type');
    emitToUser(userId, 'expense:updated', populated);

    return populated;
  }

  public static async deleteExpense(expenseId: string, userId: string): Promise<void> {
    const expense = await Expense.findOne({ _id: expenseId, isDeleted: false });
    if (!expense) {
      throw new AppError('Expense transaction not found', 404, 'NOT_FOUND');
    }

    assertOwnership(expense.userId, userId, 'Expense');

    const category = await Category.findById(expense.categoryId);
    await this.assertWalletAllows(userId, expense.date, null, { type: (category?.type ?? 'expense') as 'expense' | 'income', amount: expense.amount });

    expense.isDeleted = true;
    expense.deletedAt = new Date();
    await expense.save();

    emitToUser(userId, 'expense:deleted', { id: expenseId });
  }
}
