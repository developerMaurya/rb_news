import React from 'react';
import { Link } from 'react-router-dom';
import { NewsItem } from '../../types';
import { NewsImage } from '../common/NewsImage';
import { Clock, Eye, User, Sparkles } from 'lucide-react';

export interface NewsHeroCardProps {
  news: NewsItem;
}

export const NewsHeroCard: React.FC<NewsHeroCardProps> = ({ news }) => {
  const imageUrl =
    news.featuredImageUrl ||
    (typeof news.featuredImage === 'string'
      ? news.featuredImage
      : news.featuredImage?.deliveryUrl || news.featuredImage?.url) ||
    news.imageUrl ||
    news.image;

  const categoryName = news.category?.nameHindi || news.category?.name || 'मुख्य समाचार';
  const categorySlug = news.category?.slug || '';
  const authorName = news.author?.displayName || `${news.author?.firstName || 'जन संवाद'} ${news.author?.lastName || 'टीम'}`.trim();

  return (
    <article className="flex flex-col bg-white rounded-3xl border border-slate-200 shadow-card shadow-card-hover overflow-hidden group h-full transition duration-300">
      <div className="relative block overflow-hidden bg-slate-100">
        <Link to={`/news/${news.slug}`} className="block">
          <NewsImage
            src={imageUrl}
            alt={news.title}
            aspectRatio="aspect-16/9"
            className="group-hover:scale-105 transition duration-500"
          />
        </Link>
        <div className="absolute top-4 left-4 flex items-center gap-2 z-10">
          {news.isBreaking && (
            <span className="bg-red-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest animate-pulse shadow-md flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> ब्रेकिंग
            </span>
          )}
          <Link
            to={`/category/${categorySlug}`}
            className="bg-[#2C3E70]/90 hover:bg-[#2C3E70] text-white text-[11px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider backdrop-blur-md transition shadow-sm border border-white/20"
          >
            {categoryName}
          </Link>
        </div>
      </div>

      <div className="flex flex-col flex-1 p-6 sm:p-7">
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 line-clamp-3 group-hover:text-[#2C3E70] transition leading-tight mb-3 font-baloo tracking-tight">
          <Link to={`/news/${news.slug}`}>{news.title}</Link>
        </h2>

        {news.summary && (
          <p className="text-sm sm:text-base text-slate-600 line-clamp-3 leading-relaxed mb-5 font-hindi font-medium">
            {news.summary}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between pt-4 border-t border-slate-100 text-xs text-slate-500 font-medium">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1.5 font-bold text-[#2C3E70]">
              <User className="w-3.5 h-3.5 text-[#2C3E70]" />
              {authorName}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {news.publishedAt ? new Date(news.publishedAt).toLocaleDateString('hi-IN') : 'आज'}
            </span>
          </div>

          {news.viewCount !== undefined && (
            <span className="flex items-center gap-1 text-slate-400 font-semibold">
              <Eye className="w-3.5 h-3.5 text-slate-400" />
              {news.viewCount}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};
