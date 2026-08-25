import mongoose, { Schema, Document } from 'mongoose';

export interface ITag extends Document {
  name: string;
  nameHindi?: string;
  slug: string;
  description?: string;
  usageCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const tagSchema = new Schema<ITag>(
  {
    name: { type: String, required: true, trim: true },
    nameHindi: { type: String, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String, trim: true },
    usageCount: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export const Tag = mongoose.model<ITag>('Tag', tagSchema);
