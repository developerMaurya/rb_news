import React from 'react';
import { Link } from 'react-router-dom';
import { NewsItem } from '../../types';
import { NewsImage } from '../common/NewsImage';
import { getNewsImageUrl } from '../../utils/imageHelper';
import { Clock, Eye, Sparkles } from 'lucide-react';

export interface NewsCardProps {
  news: NewsItem;
  variant?: 'standard' | 'horizontal' | 'compact';
}

export const NewsCard: React.FC<NewsCardProps> = ({ news, variant = 'standard' }) => {
  const imageUrl = getNewsImageUrl(news);
  const categoryName = news.category?.nameHindi || news.category?.name || 'समाचार';
  const categorySlug = news.category?.slug || '';

  if (variant === 'horizontal') {
    return (
      <article className="flex gap-4 p-3 bg-white rounded-2xl border border-slate-200 shadow-card shadow-card-hover transition group font-hindi">
        <Link to={`/news/${news.slug}`} className="shrink-0 overflow-hidden rounded-xl w-28 h-20 sm:w-36 sm:h-24">
          <NewsImage
            src={imageUrl}
            alt={news.title}
            aspectRatio="none"
            className="w-full h-full group-hover:scale-105 transition duration-500"
          />
        </Link>
        <div className="flex flex-col justify-between flex-1 min-w-0">
          <div>
            <Link
              to={`/category/${categorySlug}`}
              className="inline-block text-[11px] font-bold text-[#2C3E70] hover:text-red-600 uppercase tracking-wide mb-1 transition"
            >
              {categoryName}
            </Link>
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900 line-clamp-2 group-hover:text-[#2C3E70] transition leading-snug font-baloo">
              <Link to={`/news/${news.slug}`}>{news.title}</Link>
            </h3>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-400 font-medium pt-1">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3 text-slate-400" />
              {news.publishedAt ? new Date(news.publishedAt).toLocaleDateString('hi-IN') : 'हाल ही में'}
            </span>
            {news.viewCount !== undefined && (
              <span className="flex items-center gap-1">
                <Eye className="w-3 h-3 text-slate-400" />
                {news.viewCount}
              </span>
            )}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="flex flex-col bg-white rounded-2xl border border-slate-200 shadow-card shadow-card-hover transition overflow-hidden group font-hindi">
      <Link to={`/news/${news.slug}`} className="relative block overflow-hidden bg-slate-100">
        <NewsImage
          src={imageUrl}
          alt={news.title}
          aspectRatio="aspect-16/9"
          className="group-hover:scale-105 transition duration-500"
        />
        {news.isBreaking && (
          <span className="absolute top-2.5 left-2.5 bg-red-600 text-white text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase tracking-wider animate-pulse shadow-md flex items-center gap-1">
            <Sparkles className="w-3 h-3" /> ब्रेकिंग
          </span>
        )}
      </Link>
      <div className="flex flex-col flex-1 p-5">
        <Link
          to={`/category/${categorySlug}`}
          className="inline-block text-xs font-bold text-[#2C3E70] hover:text-red-600 uppercase tracking-wide mb-1.5 transition"
        >
          {categoryName}
        </Link>
        <h3 className="text-base font-extrabold text-slate-900 line-clamp-2 group-hover:text-[#2C3E70] transition leading-snug mb-2 font-baloo">
          <Link to={`/news/${news.slug}`}>{news.title}</Link>
        </h3>
        {news.summary && (
          <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed font-medium">
            {news.summary}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between pt-3 border-t border-slate-100 text-xs text-slate-400 font-medium">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {news.publishedAt ? new Date(news.publishedAt).toLocaleDateString('hi-IN') : 'आज'}
          </span>
          {news.viewCount !== undefined && (
            <span className="flex items-center gap-1">
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              {news.viewCount}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
