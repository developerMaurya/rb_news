import mongoose, { Schema, Document } from 'mongoose';

export interface ITehsil extends Document {
  district: mongoose.Types.ObjectId;
  name: string;
  nameHindi?: string;
  code?: string;
  slug: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const tehsilSchema = new Schema<ITehsil>(
  {
    district: { type: Schema.Types.ObjectId, ref: 'District', required: true, index: true },
    name: { type: String, required: true, trim: true },
    nameHindi: { type: String, trim: true },
    code: { type: String, uppercase: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    isActive: { type: Boolean, default: true, index: true },
  },
  { timestamps: true },
);

tehsilSchema.index({ district: 1, name: 1 });

export const Tehsil = mongoose.model<ITehsil>('Tehsil', tehsilSchema);
