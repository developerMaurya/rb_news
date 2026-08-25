import mongoose, { Schema, Document } from 'mongoose';

export interface IUserSettings extends Document {
  user: mongoose.Types.ObjectId;
  pushNotification: boolean;
  breakingNewsNotification: boolean;
  language: string;
  darkMode: boolean;
  selectedCategories: string[];
  updatedAt: Date;
}

const userSettingsSchema = new Schema<IUserSettings>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    pushNotification: { type: Boolean, default: true },
    breakingNewsNotification: { type: Boolean, default: true },
    language: { type: String, default: 'hi' },
    darkMode: { type: Boolean, default: false },
    selectedCategories: [{ type: String }],
  },
  { timestamps: true }
);

export const UserSettings = mongoose.model<IUserSettings>('UserSettings', userSettingsSchema);
