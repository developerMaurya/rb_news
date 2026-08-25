import mongoose, { Schema, Document } from 'mongoose';

export interface ITrendingSearch extends Document {
  keyword: string;
  count: number;
  period: string;
  createdAt: Date;
  updatedAt: Date;
}

const trendingSearchSchema = new Schema<ITrendingSearch>(
  {
    keyword: { type: String, required: true, trim: true, unique: true, index: true },
    count: { type: Number, default: 1, index: true },
    period: { type: String, default: 'daily', index: true },
  },
  { timestamps: true },
);

export const TrendingSearch = mongoose.model<ITrendingSearch>('TrendingSearch', trendingSearchSchema);
