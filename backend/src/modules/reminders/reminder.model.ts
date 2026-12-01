import { Schema, model, Document, Types } from 'mongoose';

export interface IReminder extends Document {
  userId: Types.ObjectId;
  title: string;
  dueDate: Date;
  amount?: number; // Minor units
  type: 'bill' | 'custom' | 'log_nudge';
  recurrence: 'none' | 'daily' | 'weekly' | 'monthly';
  channel: 'email' | 'in_app' | 'both';
  isSent: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const reminderSchema = new Schema<IReminder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true, trim: true },
    dueDate: { type: Date, required: true },
    amount: { type: Number },
    type: { type: String, enum: ['bill', 'custom', 'log_nudge'], default: 'custom' },
    recurrence: { type: String, enum: ['none', 'daily', 'weekly', 'monthly'], default: 'none' },
    channel: { type: String, enum: ['email', 'in_app', 'both'], default: 'both' },
    isSent: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

reminderSchema.index({ userId: 1, dueDate: 1, isSent: 1, isDeleted: 1 });

export const Reminder = model<IReminder>('Reminder', reminderSchema);
