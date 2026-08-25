import mongoose, { Schema, Document } from 'mongoose';

export interface IAnalyticsEvent extends Document {
  eventType: 'VIEW' | 'SHARE' | 'CLICK' | 'BOOKMARK' | 'VIDEO_PLAY' | 'GALLERY_VIEW';
  resourceType: 'News' | 'Video' | 'Gallery' | 'Job' | 'Scheme' | 'LiveBlog';
  resourceId: mongoose.Types.ObjectId;
  category?: mongoose.Types.ObjectId;
  state?: mongoose.Types.ObjectId;
  district?: mongoose.Types.ObjectId;
  author?: mongoose.Types.ObjectId;
  deviceType?: 'WEB' | 'ANDROID' | 'IOS';
  ipHash?: string;
  sessionHash?: string;
  createdAt: Date;
}

const analyticsEventSchema = new Schema<IAnalyticsEvent>(
  {
    eventType: {
      type: String,
      enum: ['VIEW', 'SHARE', 'CLICK', 'BOOKMARK', 'VIDEO_PLAY', 'GALLERY_VIEW'],
      required: true,
      index: true,
    },
    resourceType: {
      type: String,
      enum: ['News', 'Video', 'Gallery', 'Job', 'Scheme', 'LiveBlog'],
      required: true,
      index: true,
    },
    resourceId: { type: Schema.Types.ObjectId, required: true, index: true },
    category: { type: Schema.Types.ObjectId, ref: 'Category', index: true },
    state: { type: Schema.Types.ObjectId, ref: 'State', index: true },
    district: { type: Schema.Types.ObjectId, ref: 'District', index: true },
    author: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    deviceType: { type: String, enum: ['WEB', 'ANDROID', 'IOS'], default: 'WEB' },
    ipHash: { type: String, index: true },
    sessionHash: { type: String },
    createdAt: { type: Date, default: Date.now, expires: '90d', index: true }, // TTL automated data retention (90 days)
  },
  { timestamps: false },
);

export const AnalyticsEvent = mongoose.model<IAnalyticsEvent>(
  'AnalyticsEvent',
  analyticsEventSchema,
);
