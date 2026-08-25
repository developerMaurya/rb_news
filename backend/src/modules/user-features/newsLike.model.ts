import mongoose, { Schema, Document } from 'mongoose';

export interface INewsLike extends Document {
  user: mongoose.Types.ObjectId;
  news: mongoose.Types.ObjectId;
  createdAt: Date;
}

const newsLikeSchema = new Schema<INewsLike>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    news: { type: Schema.Types.ObjectId, ref: 'News', required: true, index: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

newsLikeSchema.index({ user: 1, news: 1 }, { unique: true });

export const NewsLike = mongoose.model<INewsLike>('NewsLike', newsLikeSchema);
