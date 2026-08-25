import mongoose, { Schema, Document } from 'mongoose';

export interface ICategory extends Document {
  name: string;
  nameHindi?: string;
  slug: string;
  description?: string;
  parent?: mongoose.Types.ObjectId;
  icon?: string;
  order: number;
  isActive: boolean;
  seoTitle?: string;
  seoDescription?: string;
  subCategories?: string[];
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, trim: true },
    nameHindi: { type: String, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    description: { type: String },
    parent: { type: Schema.Types.ObjectId, ref: 'Category', default: null, index: true },
    icon: { type: String },
    order: { type: Number, default: 0, index: true },
    isActive: { type: Boolean, default: true, index: true },
    seoTitle: { type: String },
    seoDescription: { type: String },
    subCategories: [{ type: String }],
  },
  { timestamps: true },
);

categorySchema.index({ parent: 1, order: 1 });

export const Category = mongoose.model<ICategory>('Category', categorySchema);
