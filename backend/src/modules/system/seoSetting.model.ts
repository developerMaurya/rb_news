import mongoose, { Schema, Document } from 'mongoose';

export interface ISeoSetting extends Document {
  page: string;
  title?: string;
  description?: string;
  keywords?: string[];
  ogImage?: string;
  canonicalUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

const seoSettingSchema = new Schema<ISeoSetting>(
  {
    page: { type: String, required: true, unique: true, index: true },
    title: { type: String },
    description: { type: String },
    keywords: [{ type: String }],
    ogImage: { type: String },
    canonicalUrl: { type: String },
  },
  { timestamps: true },
);

export const SeoSetting = mongoose.model<ISeoSetting>('SeoSetting', seoSettingSchema);
