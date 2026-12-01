import { Schema, model, Document, Types } from 'mongoose';

export interface IExpense extends Document {
  userId: Types.ObjectId;
  categoryId: Types.ObjectId;
  amount: number; // Integer minor units (e.g. paise / cents)
  currency: string;
  description?: string;
  date: Date;
  month?: string; // UTC month key YYYY-MM; backfilled for existing records
  paymentMethod: 'cash' | 'upi' | 'card' | 'bank_transfer' | 'other';
  isDeleted: boolean;
  deletedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const expenseSchema = new Schema<IExpense>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', required: true },
    amount: {
      type: Number,
      required: true,
      validate: {
        validator: Number.isInteger,
        message: '{VALUE} is not an integer. Amounts must be stored in minor units.',
      },
    },
    currency: { type: String, default: 'INR' },
    description: { type: String, trim: true },
    date: { type: Date, default: Date.now },
    month: { type: String, match: /^\d{4}-(0[1-9]|1[0-2])$/ },
    paymentMethod: {
      type: String,
      enum: ['cash', 'upi', 'card', 'bank_transfer', 'other'],
      default: 'upi',
    },
    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

expenseSchema.index({ userId: 1, isDeleted: 1, date: -1 });
expenseSchema.index({ userId: 1, isDeleted: 1, month: 1 });
expenseSchema.index({ userId: 1, categoryId: 1, isDeleted: 1 });

export const Expense = model<IExpense>('Expense', expenseSchema);
