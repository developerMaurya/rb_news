import mongoose, { Schema, Document } from 'mongoose';

export interface INewsRevision extends Document {
  news: mongoose.Types.ObjectId;
  version: number;
  title: string;
  shortDescription?: string;
  content: string;
  featuredImage?: string;
  category?: mongoose.Types.ObjectId;
  tags?: mongoose.Types.ObjectId[];
  modifiedBy: mongoose.Types.ObjectId;
  changeSummary?: string;
  createdAt: Date;
}

const newsRevisionSchema = new Schema<INewsRevision>(
  {
    news: { type: Schema.Types.ObjectId, ref: 'News', required: true, index: true },
    version: { type: Number, required: true },
    title: { type: String, required: true },
    shortDescription: { type: String },
    content: { type: String, required: true },
    featuredImage: { type: String },
    category: { type: Schema.Types.Mixed },
    tags: [{ type: Schema.Types.Mixed }],
    modifiedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    changeSummary: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

newsRevisionSchema.index({ news: 1, version: -1 });

export const NewsRevision = mongoose.model<INewsRevision>('NewsRevision', newsRevisionSchema);
