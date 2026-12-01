import { Schema, model, Document, Types } from 'mongoose';

export interface IInsight extends Document {
  userId: Types.ObjectId;
  title: string;
  message: string;
  type: 'warning' | 'info' | 'tip' | 'achievement';
  category: string;
  isRead: boolean;
  createdAt: Date;
}

const insightSchema = new Schema<IInsight>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, enum: ['warning', 'info', 'tip', 'achievement'], default: 'info' },
    category: { type: String, default: 'general' },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

insightSchema.index({ userId: 1, createdAt: -1 });

export const Insight = model<IInsight>('Insight', insightSchema);
