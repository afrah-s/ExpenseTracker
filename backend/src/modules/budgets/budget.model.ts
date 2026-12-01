import { Schema, model, Document, Types } from 'mongoose';

export interface IBudget extends Document {
  userId: Types.ObjectId;
  categoryId?: Types.ObjectId; // null for total overall budget
  amount: number; // Integer minor units (e.g. paise / cents)
  period: 'monthly' | 'semester';
  startDate: Date;
  endDate: Date;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const budgetSchema = new Schema<IBudget>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    categoryId: { type: Schema.Types.ObjectId, ref: 'Category', default: null },
    amount: {
      type: Number,
      required: true,
      validate: {
        validator: Number.isInteger,
        message: '{VALUE} is not an integer. Amounts must be stored in minor units.',
      },
    },
    period: { type: String, enum: ['monthly', 'semester'], default: 'monthly' },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

budgetSchema.index({ userId: 1, isDeleted: 1 });

export const Budget = model<IBudget>('Budget', budgetSchema);
