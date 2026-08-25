import React from 'react';
import { Link } from 'react-router-dom';
import { LiveBlog } from '../../types';
import { NewsImage } from '../common/NewsImage';
import { formatHindiDate } from '../../utils/dateFormatter';
import { Radio, Clock, ArrowRight } from 'lucide-react';

export interface LiveBlogCardProps {
  blog: LiveBlog;
}

export const LiveBlogCard: React.FC<LiveBlogCardProps> = ({ blog }) => {
  if (!blog) return null;

  const isLive = blog.status === 'LIVE' || blog.isLive;
  const isEnded = blog.status === 'ENDED';
  const isUpcoming = blog.status === 'UPCOMING' || blog.status === 'DRAFT';

  const imageUrl =
    typeof blog.featuredImage === 'string'
      ? blog.featuredImage
      : blog.featuredImage?.deliveryUrl || blog.featuredImage?.url || blog.coverImage;

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-2xs hover:shadow-md transition duration-200 flex flex-col font-hindi group">
      {/* Cover Image & Status Badge */}
      <div className="relative aspect-16/9 overflow-hidden bg-slate-100">
        <NewsImage src={imageUrl} alt={blog.title} aspectRatio="none" className="w-full h-full object-cover" />

        <div className="absolute top-3 left-3">
          {isLive && (
            <span className="inline-flex items-center gap-1.5 bg-red-600 text-white text-xs font-black px-3 py-1 rounded-full shadow-md animate-pulse">
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              लाइव अपडेट (LIVE)
            </span>
          )}

          {isEnded && (
            <span className="inline-flex items-center gap-1 bg-slate-800 text-slate-200 text-xs font-black px-3 py-1 rounded-full shadow-md">
              <Radio className="w-3.5 h-3.5" />
              समाप्त (ENDED)
            </span>
          )}

          {isUpcoming && (
            <span className="inline-flex items-center gap-1 bg-amber-500 text-white text-xs font-black px-3 py-1 rounded-full shadow-md">
              <Clock className="w-3.5 h-3.5" />
              आगामी (UPCOMING)
            </span>
          )}
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-2">
          {blog.category && (
            <span className="text-xs font-bold text-red-600 uppercase tracking-wider">
              {blog.category.hindiName || blog.category.name}
            </span>
          )}

          <h3 className="text-lg sm:text-xl font-black text-slate-900 group-hover:text-red-600 transition leading-snug line-clamp-2">
            <Link to={`/live-blog/${blog.slug}`}>{blog.title}</Link>
          </h3>

          {(blog.description || blog.summary) && (
            <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed font-medium">
              {blog.description || blog.summary}
            </p>
          )}
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-bold text-slate-500">
          <span>{formatHindiDate(blog.startedAt || blog.publishedAt || blog.createdAt)}</span>
          <Link
            to={`/live-blog/${blog.slug}`}
            className="text-red-600 hover:underline flex items-center gap-1"
          >
            लाइव ब्लॉग पढ़ें <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
