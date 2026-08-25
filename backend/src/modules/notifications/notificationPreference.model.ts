import mongoose, { Schema, Document } from 'mongoose';

export interface INotificationPreference extends Document {
  user: mongoose.Types.ObjectId;
  breakingNews: boolean;
  latestNews: boolean;
  videos: boolean;
  photos: boolean;
  liveBlog: boolean;
  jobs: boolean;
  schemes: boolean;
  weather: boolean;
  horoscope: boolean;
  system: boolean;
  enabled: boolean;
  quietHours: {
    enabled: boolean;
    start?: string; // e.g. "22:00"
    end?: string; // e.g. "06:00"
  };
  preferredLanguage: string;
  subscribedCategories: mongoose.Types.ObjectId[];
  subscribedStates: mongoose.Types.ObjectId[];
  subscribedDistricts: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const notificationPreferenceSchema = new Schema<INotificationPreference>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true, index: true },
    breakingNews: { type: Boolean, default: true },
    latestNews: { type: Boolean, default: true },
    videos: { type: Boolean, default: true },
    photos: { type: Boolean, default: true },
    liveBlog: { type: Boolean, default: true },
    jobs: { type: Boolean, default: true },
    schemes: { type: Boolean, default: true },
    weather: { type: Boolean, default: true },
    horoscope: { type: Boolean, default: true },
    system: { type: Boolean, default: true },
    enabled: { type: Boolean, default: true },
    quietHours: {
      enabled: { type: Boolean, default: false },
      start: { type: String, default: '22:00' },
      end: { type: String, default: '06:00' },
    },
    preferredLanguage: { type: String, default: 'hi' },
    subscribedCategories: [{ type: Schema.Types.ObjectId, ref: 'Category' }],
    subscribedStates: [{ type: Schema.Types.ObjectId, ref: 'State' }],
    subscribedDistricts: [{ type: Schema.Types.ObjectId, ref: 'District' }],
  },
  { timestamps: true },
);

export const NotificationPreference = mongoose.model<INotificationPreference>(
  'NotificationPreference',
  notificationPreferenceSchema,
);
