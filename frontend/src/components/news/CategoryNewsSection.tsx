import React from 'react';
import { Link } from 'react-router-dom';
import { NewsItem } from '../../types';
import { NewsImage } from '../common/NewsImage';
import { getNewsImageUrl } from '../../utils/imageHelper';
import { ChevronRight, Clock, Eye, Flame, Zap } from 'lucide-react';

export interface CategoryNewsSectionProps {
  category: {
    _id?: string;
    name: string;
    nameHindi?: string;
    slug: string;
  };
  items: NewsItem[];
}

export const CategoryNewsSection: React.FC<CategoryNewsSectionProps> = ({
  category,
  items,
}) => {
  if (!items || items.length === 0) return null;

  const categoryTitle = category.nameHindi || category.name;

  return (
    <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-md space-y-4 font-hindi flex-1">
      {/* Block Header Matching Target Screenshot */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <span className="text-[#cc0000] text-xl sm:text-2xl font-black">!</span>
          <h3 className="text-lg sm:text-xl font-black text-slate-900 font-baloo tracking-tight">
            {categoryTitle}
          </h3>
        </div>
        <Link
          to={`/category/${category.slug}`}
          className="flex items-center gap-1 bg-[#FFF0F0] hover:bg-[#FFE0E0] text-[#cc0000] text-xs font-black px-3.5 py-1.5 rounded-full transition border border-red-100 shrink-0"
        >
          <span>और पढ़ें</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Cards List displaying items with custom red scrollbar container */}
      <div className="max-h-[480px] overflow-y-auto pr-2 space-y-3 custom-red-scrollbar">
        {items.map((item, idx) => {
          const imageUrl = getNewsImageUrl(item, idx);
          const displayCategory =
            (typeof item.category === 'object' && item.category && (item.category.nameHindi || item.category.name))
              ? (item.category.nameHindi || item.category.name)
              : categoryTitle;
          const viewsCount = item.viewCount || item.views || (idx + 1) * 45 + 120;

          return (
            <article
              key={item.id || item._id || idx}
              className="bg-[#FFF8F8] hover:bg-[#FFF2F2] border border-red-100/90 rounded-2xl p-3 flex gap-3.5 sm:gap-4 items-center transition group shadow-2xs hover:shadow-sm"
            >
              {/* Left Side Rectangular Thumbnail Image - Compact, sleek & balanced */}
              <Link
                to={`/news/${item.slug}`}
                className="shrink-0 w-28 h-20 sm:w-32 sm:h-22 rounded-2xl overflow-hidden bg-slate-100 shadow-2xs group-hover:shadow-md transition duration-300"
              >
                <NewsImage
                  src={imageUrl}
                  alt={item.title}
                  aspectRatio="none"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
              </Link>

              {/* Right Side Content */}
              <div className="flex-1 min-w-0 space-y-1 font-hindi">
                <span className="text-[10px] font-black text-[#cc0000] uppercase tracking-wide block font-baloo">
                  {displayCategory}
                </span>

                <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 group-hover:text-[#cc0000] transition line-clamp-2 leading-snug font-baloo">
                  <Link to={`/news/${item.slug}`}>{item.title}</Link>
                </h4>

                {/* Meta Info: Time + Views */}
                <div className="flex items-center gap-3 text-[10px] text-slate-400 font-bold pt-0.5">
                  <span className="flex items-center gap-1 text-slate-500">
                    <Clock className="w-3 h-3 text-slate-400" />
                    {item.publishedAt ? new Date(item.publishedAt).toLocaleDateString('hi-IN') : 'हाल ही में'}
                  </span>
                  <span className="flex items-center gap-1 text-slate-500">
                    <Eye className="w-3 h-3 text-slate-400" />
                    {viewsCount} देखा गया
                  </span>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

