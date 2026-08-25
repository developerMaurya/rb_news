import mongoose, { Schema, Document } from 'mongoose';

export interface IReadingHistory extends Document {
  user: mongoose.Types.ObjectId;
  news: mongoose.Types.ObjectId;
  readAt: Date;
}

const readingHistorySchema = new Schema<IReadingHistory>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    news: { type: Schema.Types.ObjectId, ref: 'News', required: true, index: true },
    readAt: { type: Date, default: Date.now },
  },
  { timestamps: { createdAt: 'readAt', updatedAt: false } }
);

readingHistorySchema.index({ user: 1, news: 1 }, { unique: true });
readingHistorySchema.index({ user: 1, readAt: -1 });

export const ReadingHistory = mongoose.model<IReadingHistory>('ReadingHistory', readingHistorySchema);
