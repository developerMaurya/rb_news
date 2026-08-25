import mongoose, { Schema, Document } from 'mongoose';

export interface ILiveBlogPost extends Document {
  liveBlog: mongoose.Types.ObjectId;
  title?: string;
  content: string;
  media: mongoose.Types.ObjectId[];
  video?: mongoose.Types.ObjectId;
  author: mongoose.Types.ObjectId;
  isPinned: boolean;
  publishedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const liveBlogPostSchema = new Schema<ILiveBlogPost>(
  {
    liveBlog: { type: Schema.Types.ObjectId, ref: 'LiveBlog', required: true, index: true },
    title: { type: String, trim: true },
    content: { type: String, required: true },
    media: [{ type: Schema.Types.ObjectId, ref: 'Media' }],
    video: { type: Schema.Types.ObjectId, ref: 'Media' },
    author: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    isPinned: { type: Boolean, default: false, index: true },
    publishedAt: { type: Date, default: Date.now, index: true },
  },
  { timestamps: true },
);

liveBlogPostSchema.index({ liveBlog: 1, isPinned: -1, publishedAt: -1 });

export const LiveBlogPost = mongoose.model<ILiveBlogPost>('LiveBlogPost', liveBlogPostSchema);
