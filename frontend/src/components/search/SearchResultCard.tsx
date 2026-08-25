import React from 'react';
import { Link } from 'react-router-dom';
import { NewsImage } from '../common/NewsImage';
import { formatHindiDate } from '../../utils/dateFormatter';
import { Newspaper, Play, Images, Briefcase, Landmark, Clock, ArrowRight } from 'lucide-react';

export interface SearchResultCardProps {
  item: any;
  contentType?: 'news' | 'video' | 'gallery' | 'job' | 'scheme';
}

export const SearchResultCard: React.FC<SearchResultCardProps> = ({ item, contentType = 'news' }) => {
  if (!item) return null;

  const title = item.title || item.name;
  const description = item.shortDescription || item.description || item.summary || item.content;
  const slug = item.slug;

  const imageUrl =
    item.imageUrl ||
    item.image ||
    (typeof item.featuredImage === 'string'
      ? item.featuredImage
      : item.featuredImage?.deliveryUrl || item.featuredImage?.url) ||
    (item.coverMedia?.deliveryUrl || item.coverMedia?.url) ||
    (item.media?.deliveryUrl || item.media?.url);

  let targetUrl = `/news/${slug}`;
  let typeLabel = 'समाचार';
  let TypeIcon = Newspaper;

  if (contentType === 'video' || item.videoUrl) {
    targetUrl = `/news/${slug}`;
    typeLabel = 'वीडियो';
    TypeIcon = Play;
  } else if (contentType === 'gallery' || item.images) {
    targetUrl = `/news/${slug}`;
    typeLabel = 'फोटो गैलरी';
    TypeIcon = Images;
  } else if (contentType === 'job' || item.organization) {
    targetUrl = `/jobs`;
    typeLabel = 'सरकारी नौकरी';
    TypeIcon = Briefcase;
  } else if (contentType === 'scheme' || item.department) {
    targetUrl = `/schemes`;
    typeLabel = 'योजना';
    TypeIcon = Landmark;
  }

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs hover:shadow-md transition duration-200 flex flex-col sm:flex-row gap-4 font-hindi group">
      {imageUrl && (
        <div className="w-full sm:w-44 h-32 shrink-0 overflow-hidden rounded-lg bg-slate-100 relative">
          <NewsImage src={imageUrl} alt={title} aspectRatio="none" className="w-full h-full object-cover" />
          <span className="absolute top-2 left-2 bg-slate-950/80 text-white text-[10px] font-black px-2 py-0.5 rounded-md flex items-center gap-1">
            <TypeIcon className="w-3 h-3 text-red-500" />
            {typeLabel}
          </span>
        </div>
      )}

      <div className="flex-1 min-w-0 space-y-1.5">
        <div className="flex items-center justify-between text-xs text-slate-500">
          {item.category && (
            <span className="font-bold text-red-600">
              {item.category.hindiName || item.category.name}
            </span>
          )}
          {item.publishedAt && (
            <span className="flex items-center gap-1 text-[11px] font-medium ml-auto">
              <Clock className="w-3 h-3 text-slate-400" />
              {formatHindiDate(item.publishedAt)}
            </span>
          )}
        </div>

        <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-red-600 transition line-clamp-2 leading-snug">
          <Link to={targetUrl}>{title}</Link>
        </h3>

        {description && (
          <p className="text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed font-medium">
            {description}
          </p>
        )}

        <div className="pt-1">
          <Link
            to={targetUrl}
            className="inline-flex items-center gap-1 text-xs font-bold text-red-600 group-hover:underline"
          >
            पूरा पढ़ें <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
