import mongoose, { Schema, Document } from 'mongoose';

export interface IDistrict extends Document {
  state: mongoose.Types.ObjectId;
  name: string;
  nameHindi?: string;
  code?: string;
  slug: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const districtSchema = new Schema<IDistrict>(
  {
    state: { type: Schema.Types.ObjectId, ref: 'State', required: true, index: true },
    name: { type: String, required: true, trim: true },
    nameHindi: { type: String, trim: true },
    code: { type: String, uppercase: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

districtSchema.index({ state: 1, name: 1 });

export const District = mongoose.model<IDistrict>('District', districtSchema);
