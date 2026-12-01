import { Types } from 'mongoose';
import { WalletMonth } from './wallet.model';
import { AppError } from '../../utils/appError';
import { assertMonth, monthBounds, monthKey } from '../../utils/month';
import { sumByCategoryType } from '../../utils/transactionTotals';
import { computeLeftover, computeWalletBalance } from './wallet.calc';
import { withWalletMonthLock } from './walletMonthLock';

const finalizedError = () =>
  new AppError('This month is finalized. Reopen it (with confirmation) before changing the Wallet.', 409, 'WALLET_MONTH_FINALIZED');

export class WalletService {
  static async get(userId: string, month = monthKey()) {
    assertMonth(month);
    const r = await WalletMonth.findOne({ userId, month });
    const totals = await sumByCategoryType(userId, monthBounds(month));
    const spent = totals.expense;
    // Income transactions (for example, Pocket Money) are added to this month's Wallet.
    const incomeAdded = totals.income;
    const base = {
      allowance: r?.allowance ?? 0,
      allowanceConfirmed: r?.allowanceConfirmed ?? false,
      topUps: r?.topUps ?? 0,
      incomeAdded,
      spent,
    };
    const finalized = r?.finalized ?? false;
    const rolloverSavings = r?.rolloverSavings ?? 0;
    // The transfer only counts as "moved out of the Wallet" while the month is finalized.
    const transferredToSavings = finalized ? rolloverSavings : 0;
    const leftover = computeLeftover(base);
    return {
      month, ...base,
      directSavings: r?.directSavings ?? 0,
      savingsGoal: r?.savingsGoal ?? 0,
      rolloverSavings,
      transferredToSavings,
      leftover, // starting + top-ups + income − expenses, before the savings transfer
      walletBalance: computeWalletBalance({ ...base, transferredToSavings }),
      finalized,
      finalizedAt: r?.finalizedAt ?? null,
    };
  }

  /** Run an update against an OPEN month. Never touches a finalized month, never creates a duplicate. */
  private static async updateOpenMonth(userId: string, month: string, update: Record<string, unknown>) {
    try {
      const r = await WalletMonth.findOneAndUpdate(
        { userId, month, finalized: false }, update,
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );
      return r;
    } catch (e: any) {
      // The filter excluded the (finalized) record, so the upsert tried to insert a duplicate (userId, month).
      if (e?.code === 11000) throw finalizedError();
      throw e;
    }
  }

  static async confirmAllowance(userId: string, amount: number, month = monthKey()) {
    assertMonth(month);
    if (!Number.isInteger(amount) || amount < 0) throw new AppError('Allowance must be a non-negative amount in paise', 400, 'INVALID_AMOUNT');
    const current = await this.get(userId, month);
    if (current.finalized) throw finalizedError();
    // Lowering the starting amount must not leave the month with a negative balance.
    if (amount + current.topUps + current.incomeAdded - current.spent < 0) {
      throw new AppError('This allowance is lower than what you have already spent this month', 400, 'ALLOWANCE_BELOW_SPENT');
    }
    return this.updateOpenMonth(userId, month, { $set: { allowance: amount, allowanceConfirmed: true } });
  }

  static async topUp(userId: string, amount: number, destination: 'wallet' | 'savings', month = monthKey()) {
    assertMonth(month);
    if (!Number.isInteger(amount) || amount <= 0) throw new AppError('Amount must be a positive integer in paise', 400, 'INVALID_AMOUNT');
    if (destination !== 'wallet' && destination !== 'savings') throw new AppError('Destination must be wallet or savings', 400, 'INVALID_DESTINATION');
    const update = destination === 'wallet'
      ? { $inc: { topUps: amount } }
      : { $inc: { directSavings: amount }, $push: { savingsHistory: { type: 'direct_deposit', amount, at: new Date() } } };
    return this.updateOpenMonth(userId, month, update);
  }

  /**
   * Move the remaining Wallet balance into this month's savings and lock the month.
   *
   * Idempotent and double-transfer-proof:
   *  1. The month is *claimed* with a single atomic `finalized:false -> true` update. Only one caller can win;
   *     every repeat (double click, retry, parallel request) loses the claim and transfers nothing.
   *  2. The leftover is then written with `$set` (never `$inc`), so even a replay cannot add it twice.
   *  3. If step 2 fails, the claim is rolled back so the user can retry.
   */
  static async finalize(userId: string, month = monthKey()) {
    return withWalletMonthLock(userId, month, async () => {
      assertMonth(month);
      const existing = await WalletMonth.findOne({ userId, month });
      if (!existing?.allowanceConfirmed) throw new AppError('Confirm this month’s allowance first', 400, 'ALLOWANCE_REQUIRED');
      if (existing.finalized) return { ...(await this.get(userId, month)), alreadyFinalized: true, transferred: 0 };

      const claimed = await WalletMonth.findOneAndUpdate(
        { userId, month, allowanceConfirmed: true, finalized: false },
        { $set: { finalized: true, finalizedAt: new Date() } },
        { new: true },
      );
      if (!claimed) return { ...(await this.get(userId, month)), alreadyFinalized: true, transferred: 0 };

      try {
        // Expenses/income are blocked now that the month is finalized, so this number is stable.
        const { leftover } = await this.get(userId, month);
        const transferred = Math.max(0, leftover);
        await WalletMonth.updateOne(
          { _id: claimed._id, finalized: true },
          {
            $set: { rolloverSavings: transferred },
            ...(transferred > 0 ? { $push: { savingsHistory: { type: 'month_end_transfer', amount: transferred, at: new Date() } } } : {}),
          },
        );
        return { ...(await this.get(userId, month)), alreadyFinalized: false, transferred };
      } catch (e) {
        await WalletMonth.updateOne({ _id: claimed._id }, { $set: { finalized: false, rolloverSavings: 0 }, $unset: { finalizedAt: '' } });
        throw e;
      }
      });
  }
  /** Explicitly reopen a finalized month. Returns the transferred amount to the Wallet and removes it from savings. */
  static async reopen(userId: string, month: string, confirm: unknown) {
    assertMonth(month);
    if (confirm !== true) throw new AppError('Reopening a finalized month requires explicit confirmation', 400, 'CONFIRMATION_REQUIRED');
    const now = new Date();
    // Pipeline update so the reversed amount is read from the same document state that is being cleared.
    const r = await WalletMonth.findOneAndUpdate(
      { userId, month, finalized: true },
      [{
        $set: {
          savingsHistory: { $concatArrays: [{ $ifNull: ['$savingsHistory', []] }, [{ type: 'reopen_reversal', amount: '$rolloverSavings', at: now }]] },
          rolloverSavings: 0,
          finalized: false,
        },
      }, { $unset: 'finalizedAt' }],
      { new: true, updatePipeline: true },
    );
    if (!r) throw new AppError('This month is not finalized', 409, 'MONTH_NOT_FINALIZED');
    return this.get(userId, month);
  }


  static async setSavingsGoal(userId: string, amount: number, month = monthKey()) {
    assertMonth(month);
    if (!Number.isInteger(amount) || amount < 0) throw new AppError('Savings goal must be a non-negative amount in paise', 400, 'INVALID_AMOUNT');
    // Goals are preferences and may be edited even after a month is finalized.
    return WalletMonth.findOneAndUpdate(
      { userId, month },
      { $set: { savingsGoal: amount }, $setOnInsert: { allowance: 0, allowanceConfirmed: false } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
  }

  static async totalSavings(userId: string) {
    const rows = await WalletMonth.aggregate([
      { $match: { userId: new Types.ObjectId(userId) } },
      { $group: { _id: null, total: { $sum: { $add: ['$directSavings', '$rolloverSavings'] } } } },
    ]);
    return rows[0]?.total ?? 0;
  }

  /** Savings totals per month plus a newest-first history of every transfer/reversal/deposit. */
  static async savingsOverview(userId: string) {
    const docs = await WalletMonth.find({ userId }).sort({ month: -1 });
    const byMonth = docs
      .map((d) => ({ month: d.month, direct: d.directSavings, rollover: d.rolloverSavings, total: d.directSavings + d.rolloverSavings, finalized: d.finalized }))
      .filter((m) => m.total > 0 || m.finalized);
    const history = docs
      .flatMap((d) => (d.savingsHistory ?? []).map((h) => ({ month: d.month, type: h.type, amount: h.amount, at: h.at })))
      .sort((a, b) => b.at.getTime() - a.at.getTime());
    return { totalSavings: byMonth.reduce((s, m) => s + m.total, 0), byMonth, history };
  }
}
