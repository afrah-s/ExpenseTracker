import mongoose from 'mongoose';
import { env } from '../src/config/env';
import { Expense } from '../src/modules/expenses/expense.model';
import { monthKey } from '../src/utils/month';

/** Backfill the UTC YYYY-MM field on legacy expenses. Run with: npm run backfill:expense-month */
async function main() {
  await mongoose.connect(env.MONGODB_URI);
  const cursor = Expense.find({ $or: [{ month: { $exists: false } }, { month: null }] })
    .select('_id date')
    .lean()
    .cursor();
  let operations: any[] = [];
  let updated = 0;
  for await (const expense of cursor) {
    operations.push({ updateOne: { filter: { _id: expense._id }, update: { $set: { month: monthKey(new Date(expense.date)) } } } });
    if (operations.length >= 500) {
      const result = await Expense.bulkWrite(operations, { ordered: false });
      updated += result.modifiedCount;
      operations = [];
    }
  }
  if (operations.length) {
    const result = await Expense.bulkWrite(operations, { ordered: false });
    updated += result.modifiedCount;
  }
  console.log(`Backfilled month for ${updated} expenses.`);
  await mongoose.disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exitCode = 1;
});
