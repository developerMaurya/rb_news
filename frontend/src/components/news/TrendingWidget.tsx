import React, { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { NewsItem } from '../../types';
import { NewsImage } from '../common/NewsImage';
import { getNewsImageUrl } from '../../utils/imageHelper';
import { Clock, Eye, Sparkles } from 'lucide-react';

export interface TrendingWidgetProps {
  items: NewsItem[];
}

export const TrendingWidget: React.FC<TrendingWidgetProps> = ({ items }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isPaused, setIsPaused] = useState(false);

  // Duplicate items array for smooth infinite scrolling loop
  const displayItems = items && items.length > 0
    ? [...items, ...items, ...items]
    : [];

  useEffect(() => {
    const container = scrollRef.current;
    if (!container || isPaused || displayItems.length === 0) return;

    const interval = setInterval(() => {
      if (container.scrollTop >= container.scrollHeight / 2) {
        container.scrollTop = 0;
      } else {
        container.scrollTop += 1;
      }
    }, 35);

    return () => clearInterval(interval);
  }, [isPaused, displayItems.length]);

  if (!items || items.length === 0) return null;

  return (
    <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-md space-y-3 font-hindi">
      {/* Header Matching Target Screenshot */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <span className="text-[#cc0000] text-xl font-black">!</span>
          <h3 className="text-lg sm:text-xl font-black text-slate-900 font-baloo tracking-tight">
            ट्रेंडिंग न्यूज़ (Trending News)
          </h3>
        </div>
        <span className="text-[10px] font-extrabold text-[#cc0000] bg-red-50 px-2.5 py-0.5 rounded-full border border-red-100 animate-pulse flex items-center gap-1">
          <Sparkles className="w-3 h-3 text-[#cc0000]" />
          <span>AUTO SCROLL</span>
        </span>
      </div>

      {/* Smooth Continuous Vertical Auto-Scroll Container */}
      <div
        ref={scrollRef}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="h-[460px] overflow-y-auto custom-red-scrollbar rounded-2xl bg-slate-50/50 p-2 border border-slate-100 space-y-2 cursor-pointer transition-all duration-300"
      >
        {displayItems.map((news, index) => {
          const imageUrl = getNewsImageUrl(news, index);
          const categoryName =
            (news.category as any)?.nameHindi ||
            (news.category as any)?.name ||
            (index % 2 === 0 ? 'मुख्य समाचार' : 'राज्य ख़बरें');
          const views =
            news.viewCount !== undefined
              ? news.viewCount
              : news.views !== undefined
              ? news.views
              : Math.floor(Math.random() * 80) + 15;

          return (
            <article
              key={`${news.id || news._id || index}-${index}`}
              className="py-2.5 px-3 flex gap-3 group items-center bg-white rounded-2xl border border-slate-100 shadow-2xs hover:shadow-md hover:border-red-200 transition duration-200"
            >
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10px] font-black uppercase text-[#cc0000] tracking-tight block">
                    {categoryName}
                  </span>
                  {news.isBreaking && (
                    <span className="text-[9px] font-black bg-red-600 text-white px-1.5 py-0.2 rounded uppercase animate-pulse">
                      ⚡ ब्रेकिंग
                    </span>
                  )}
                </div>
                <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 group-hover:text-[#cc0000] transition line-clamp-2 leading-snug font-baloo">
                  <Link to={`/news/${news.slug}`}>{news.title}</Link>
                </h4>
                <div className="flex items-center gap-3 text-[10px] text-slate-400 font-bold pt-0.5">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-slate-400" />
                    1 दिन पहले
                  </span>
                  <span className="flex items-center gap-1">
                    <Eye className="w-3 h-3 text-slate-400" />
                    {views}
                  </span>
                </div>
              </div>

              {/* Right Side Rectangular Thumbnail */}
              <Link
                to={`/news/${news.slug}`}
                className="shrink-0 w-20 h-14 rounded-xl overflow-hidden bg-slate-100 shadow-2xs group-hover:shadow-md transition"
              >
                <NewsImage
                  src={imageUrl}
                  alt={news.title}
                  aspectRatio="none"
                  className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                />
              </Link>
            </article>
          );
        })}
      </div>
    </div>
  );
};
