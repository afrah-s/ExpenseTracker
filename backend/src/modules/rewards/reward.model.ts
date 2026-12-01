import { Schema, model, Document, Types } from 'mongoose';

export interface IRewardEvent extends Document {
  userId: Types.ObjectId;
  eventType: 'streak_increment' | 'streak_reset' | 'badge_unlocked';
  streakCount: number;
  message: string;
  createdAt: Date;
}

const rewardEventSchema = new Schema<IRewardEvent>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    eventType: { type: String, enum: ['streak_increment', 'streak_reset', 'badge_unlocked'], required: true },
    streakCount: { type: Number, required: true },
    message: { type: String, required: true },
  },
  { timestamps: true }
);

rewardEventSchema.index({ userId: 1, createdAt: -1 });

export const RewardEvent = model<IRewardEvent>('RewardEvent', rewardEventSchema);
