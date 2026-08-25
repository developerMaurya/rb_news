import mongoose, { Schema, Document } from 'mongoose';

export interface INotificationDeepLink {
  route?: string;
  resourceType?: string;
  resourceId?: string;
  slug?: string;
}

export interface INotification extends Document {
  recipient?: mongoose.Types.ObjectId;
  recipientType: 'USER' | 'GUEST' | 'BROADCAST';
  title: string;
  body: string;
  type:
    | 'BREAKING_NEWS'
    | 'NEWS_PUBLISHED'
    | 'NEWS_SUBMITTED'
    | 'NEWS_IN_REVIEW'
    | 'NEWS_CHANGES_REQUESTED'
    | 'NEWS_APPROVED'
    | 'NEWS_REJECTED'
    | 'LIVE_BLOG'
    | 'VIDEO'
    | 'PHOTO'
    | 'JOB'
    | 'SCHEME'
    | 'SYSTEM'
    | 'CUSTOM'
    | 'REPORTER_ALERT'
    | 'SUBADMIN_ALERT'
    | 'ADMIN_ALERT';
  data?: Record<string, unknown>;
  deepLink?: INotificationDeepLink;
  isRead: boolean;
  readAt?: Date;
  readBy?: mongoose.Types.ObjectId[];
  status: 'QUEUED' | 'SENDING' | 'SENT' | 'FAILED' | 'CANCELLED';
  scheduledAt?: Date;
  sentAt?: Date;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    recipient: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    recipientType: {
      type: String,
      enum: ['USER', 'GUEST', 'BROADCAST'],
      default: 'USER',
      index: true,
    },
    title: { type: String, required: true },
    body: { type: String, required: true },
    type: {
      type: String,
      enum: [
        'BREAKING_NEWS',
        'NEWS_PUBLISHED',
        'NEWS_SUBMITTED',
        'NEWS_IN_REVIEW',
        'NEWS_CHANGES_REQUESTED',
        'NEWS_APPROVED',
        'NEWS_REJECTED',
        'LIVE_BLOG',
        'VIDEO',
        'PHOTO',
        'JOB',
        'SCHEME',
        'SYSTEM',
        'CUSTOM',
        'REPORTER_ALERT',
        'SUBADMIN_ALERT',
        'ADMIN_ALERT',
      ],
      required: true,
      index: true,
    },
    data: { type: Schema.Types.Mixed, default: {} },
    deepLink: {
      route: { type: String },
      resourceType: { type: String },
      resourceId: { type: String },
      slug: { type: String },
    },
    isRead: { type: Boolean, default: false, index: true },
    readAt: { type: Date },
    readBy: [{ type: Schema.Types.ObjectId, ref: 'User', index: true }],
    status: {
      type: String,
      enum: ['QUEUED', 'SENDING', 'SENT', 'FAILED', 'CANCELLED'],
      default: 'QUEUED',
      index: true,
    },
    scheduledAt: { type: Date },
    sentAt: { type: Date },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true },
);

export const Notification = mongoose.model<INotification>('Notification', notificationSchema);
