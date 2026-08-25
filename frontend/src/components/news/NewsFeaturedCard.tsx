import React from 'react';
import { Link } from 'react-router-dom';
import { NewsItem } from '../../types';
import { NewsImage } from '../common/NewsImage';
import { Clock } from 'lucide-react';

export interface NewsFeaturedCardProps {
  news: NewsItem;
}

export const NewsFeaturedCard: React.FC<NewsFeaturedCardProps> = ({ news }) => {
  const imageUrl =
    news.featuredImageUrl ||
    (typeof news.featuredImage === 'string'
      ? news.featuredImage
      : news.featuredImage?.deliveryUrl || news.featuredImage?.url) ||
    news.imageUrl ||
    news.image;

  const categoryName = news.category?.nameHindi || news.category?.name || 'समाचार';
  const categorySlug = news.category?.slug || '';

  return (
    <article className="flex gap-4 p-3.5 bg-white rounded-2xl border border-slate-200 shadow-card shadow-card-hover group transition duration-300">
      <Link to={`/news/${news.slug}`} className="shrink-0 overflow-hidden rounded-xl w-28 h-22 sm:w-32 sm:h-24">
        <NewsImage
          src={imageUrl}
          alt={news.title}
          aspectRatio="none"
          className="w-full h-full group-hover:scale-105 transition duration-300"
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
        <div className="flex items-center gap-2 text-xs text-slate-400 font-medium pt-1">
          <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span>{news.publishedAt ? new Date(news.publishedAt).toLocaleDateString('hi-IN') : 'हाल ही में'}</span>
        </div>
      </div>
    </article>
  );
};
