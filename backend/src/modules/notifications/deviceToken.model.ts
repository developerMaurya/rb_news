import mongoose, { Schema, Document } from 'mongoose';

export interface IDeviceToken extends Document {
  user?: mongoose.Types.ObjectId;
  token: string;
  platform: 'ANDROID' | 'IOS' | 'WEB';
  deviceId?: string;
  appVersion?: string;
  osVersion?: string;
  deviceModel?: string;
  locale?: string;
  timezone?: string;
  isActive: boolean;
  lastSeenAt: Date;
  lastNotificationAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const deviceTokenSchema = new Schema<IDeviceToken>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    token: { type: String, required: true, unique: true, index: true },
    platform: { type: String, enum: ['ANDROID', 'IOS', 'WEB'], required: true, index: true },
    deviceId: { type: String, index: true },
    appVersion: { type: String },
    osVersion: { type: String },
    deviceModel: { type: String },
    locale: { type: String, default: 'hi-IN' },
    timezone: { type: String, default: 'Asia/Kolkata' },
    isActive: { type: Boolean, default: true, index: true },
    lastSeenAt: { type: Date, default: Date.now },
    lastNotificationAt: { type: Date },
  },
  { timestamps: true },
);

export const DeviceToken = mongoose.model<IDeviceToken>('DeviceToken', deviceTokenSchema);
