import mongoose, { Schema, Document } from 'mongoose';

export interface IUserSession extends Document {
  user: mongoose.Types.ObjectId;
  sessionId: string;
  refreshTokenHash: string;
  deviceInfo?: string;
  ipAddress?: string;
  isRevoked: boolean;
  expiresAt: Date;
  lastUsedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const userSessionSchema = new Schema<IUserSession>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sessionId: { type: String, required: true, unique: true, index: true },
    refreshTokenHash: { type: String, required: true },
    deviceInfo: { type: String },
    ipAddress: { type: String },
    isRevoked: { type: Boolean, default: false, index: true },
    expiresAt: { type: Date, required: true, index: { expires: 0 } },
    lastUsedAt: { type: Date, default: Date.now },
  },
  { timestamps: true },
);

userSessionSchema.index({ user: 1, isRevoked: 1 });

export const UserSession = mongoose.model<IUserSession>('UserSession', userSessionSchema);
