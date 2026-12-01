import { Schema, model, Document, Types } from 'mongoose';

export interface ICategory extends Document {
  userId?: Types.ObjectId;
  name: string;
  icon?: string;
  color?: string;
  type: 'expense' | 'income';
  isCollegePreset: boolean;
  isDeleted: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User' },
    name: { type: String, required: true, trim: true },
    icon: { type: String, default: 'tag' },
    color: { type: String, default: '#6B7280' },
    type: { type: String, enum: ['expense', 'income'], required: true },
    isCollegePreset: { type: Boolean, default: false },
    isDeleted: { type: Boolean, default: false },
  },
  { timestamps: true }
);

categorySchema.index({ userId: 1, isDeleted: 1 });

export const Category = model<ICategory>('Category', categorySchema);
