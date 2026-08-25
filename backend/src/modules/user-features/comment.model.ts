import mongoose, { Schema, Document } from 'mongoose';

export interface IComment extends Document {
  news: mongoose.Types.ObjectId;
  user?: any;
  userName?: string;
  userEmail?: string;
  rating?: number;
  content: string;
  isApproved: boolean;
  parent?: mongoose.Types.ObjectId;
  likesCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    news: { type: Schema.Types.ObjectId, ref: 'News', required: true, index: true },
    user: { type: Schema.Types.Mixed, ref: 'User', default: null, index: true },
    userName: { type: String, default: 'जन पाठक (Reader)' },
    userEmail: { type: String },
    rating: { type: Number, default: 5 },
    content: { type: String, required: true, trim: true },
    isApproved: { type: Boolean, default: true, index: true },
    parent: { type: Schema.Types.ObjectId, ref: 'Comment', default: null, index: true },
    likesCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

commentSchema.index({ news: 1, isApproved: 1, createdAt: -1 });

export const Comment = mongoose.model<IComment>('Comment', commentSchema);
