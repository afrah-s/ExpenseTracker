import { Schema, model, Document, Types } from 'mongoose';

export type SavingsEntryType = 'month_end_transfer' | 'reopen_reversal' | 'direct_deposit';

export interface ISavingsEntry {
  type: SavingsEntryType;
  amount: number; // paise, always positive; `type` says whether it was added or removed
  at: Date;
}

export interface IWalletMonth extends Document {
  userId: Types.ObjectId;
  month: string; // YYYY-MM
  allowance: number; // paise
  allowanceConfirmed: boolean;
  topUps: number;
  directSavings: number;
  savingsGoal: number; // paise; user-set goal for this month
  /** Wallet leftover moved into savings when the month was finalized. 0 while the month is open. */
  rolloverSavings: number;
  finalized: boolean;
  finalizedAt?: Date;
  savingsHistory: ISavingsEntry[];
  createdAt: Date;
  updatedAt: Date;
}
const entrySchema = new Schema<ISavingsEntry>({
  type: { type: String, enum: ['month_end_transfer', 'reopen_reversal', 'direct_deposit'], required: true },
  amount: { type: Number, required: true, min: 0 },
  at: { type: Date, required: true },
}, { _id: false });

const schema = new Schema<IWalletMonth>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  month: { type: String, required: true, match: /^\d{4}-\d{2}$/ },
  allowance: { type: Number, default: 0, min: 0 },
  allowanceConfirmed: { type: Boolean, default: false },
  topUps: { type: Number, default: 0, min: 0 },
  directSavings: { type: Number, default: 0, min: 0 },
  savingsGoal: { type: Number, default: 0, min: 0 },
  rolloverSavings: { type: Number, default: 0, min: 0 },
  finalized: { type: Boolean, default: false },
  finalizedAt: { type: Date },
  savingsHistory: { type: [entrySchema], default: [] },
}, { timestamps: true });
schema.index({ userId: 1, month: 1 }, { unique: true });
export const WalletMonth = model<IWalletMonth>('WalletMonth', schema);
