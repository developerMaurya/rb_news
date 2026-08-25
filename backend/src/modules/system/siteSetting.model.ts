import mongoose, { Schema, Document } from 'mongoose';

export interface ISiteSetting extends Document {
  key: string;
  value: unknown;
  group?: string;
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

const siteSettingSchema = new Schema<ISiteSetting>(
  {
    key: { type: String, required: true, unique: true, index: true },
    value: { type: Schema.Types.Mixed, required: true },
    group: { type: String, default: 'general', index: true },
    description: { type: String },
  },
  { timestamps: true },
);

export const SiteSetting = mongoose.model<ISiteSetting>('SiteSetting', siteSettingSchema);
