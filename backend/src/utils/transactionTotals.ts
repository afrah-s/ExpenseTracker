import { Types } from 'mongoose';
import { Expense } from '../modules/expenses/expense.model';

export type DateRange = { start: Date; end: Date }; // [start, end)

/**
 * Shared aggregation used by Wallet, Analytics and anything else that needs
 * "total expenses / total income for a period", so every page agrees.
 */
export async function sumByCategoryType(userId: string, range: DateRange) {
  const rows = await Expense.aggregate([
    { $match: { userId: new Types.ObjectId(userId), isDeleted: false, date: { $gte: range.start, $lt: range.end } } },
    { $lookup: { from: 'categories', localField: 'categoryId', foreignField: '_id', as: 'category' } },
    { $unwind: '$category' },
    { $group: { _id: '$category.type', total: { $sum: '$amount' }, count: { $sum: 1 } } },
  ]);
  const pick = (t: string) => rows.find((r: any) => r._id === t);
  return {
    expense: (pick('expense')?.total as number) ?? 0,
    income: (pick('income')?.total as number) ?? 0,
    expenseCount: (pick('expense')?.count as number) ?? 0,
    incomeCount: (pick('income')?.count as number) ?? 0,
  };
}
