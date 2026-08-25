import mongoose, { Schema, Document } from 'mongoose';

export interface IUserFollow extends Document {
  user: mongoose.Types.ObjectId;
  type: 'category' | 'state' | 'district' | 'reporter';
  targetId: mongoose.Types.ObjectId;
  createdAt: Date;
}

const userFollowSchema = new Schema<IUserFollow>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    type: { type: String, enum: ['category', 'state', 'district', 'reporter'], required: true },
    targetId: { type: Schema.Types.ObjectId, required: true, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

userFollowSchema.index({ user: 1, type: 1, targetId: 1 }, { unique: true });

export const UserFollow = mongoose.model<IUserFollow>('UserFollow', userFollowSchema);
