import mongoose, { Schema, Document } from 'mongoose';

export interface IState extends Document {
  name: string;
  nameHindi?: string;
  code: string;
  slug: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const stateSchema = new Schema<IState>(
  {
    name: { type: String, required: true, trim: true, index: true },
    nameHindi: { type: String, trim: true },
    code: { type: String, required: true, unique: true, uppercase: true, trim: true, index: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

export const State = mongoose.model<IState>('State', stateSchema);
