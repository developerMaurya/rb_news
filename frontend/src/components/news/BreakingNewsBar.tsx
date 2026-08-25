import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, MapPin } from 'lucide-react';

export interface BreakingNewsBarProps {
  items: any[];
}

export const BreakingNewsBar: React.FC<BreakingNewsBarProps> = ({ items }) => {
  const validItems = items && items.length > 0
    ? items.filter((item) => item && (
        (typeof item.title === 'string' && item.title.trim() !== '') ||
        (typeof item.headline === 'string' && item.headline.trim() !== '')
      ))
    : [];

  if (validItems.length === 0) return null;

  const displayHeadlines = validItems.map((item) => ({
    id: item.id || item._id,
    title: item.title || item.headline,
    description: item.description || item.shortText,
    imageUrl: item.imageUrl || (item as any).image,
    place: item.place || item.district || item.state || 'उत्तर प्रदेश',
    category: typeof item.category === 'object' ? item.category?.nameHindi || item.category?.name : item.category || 'ब्रेकिंग',
    theme: item.theme || 'red',
    slug: item.slug || (item.news as any)?.slug || '',
  }));

  // Overall Ticker Theme Class (Default: Red / Orange Accent)
  const mainTheme = displayHeadlines[0]?.theme || 'red';

  const barBgClass =
    mainTheme === 'orange'
      ? 'bg-gradient-to-r from-orange-900 via-amber-900 to-orange-950 border-orange-800'
      : mainTheme === 'dark'
      ? 'bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border-slate-800'
      : mainTheme === 'light'
      ? 'bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border-slate-700'
      : 'bg-gradient-to-r from-slate-900 via-red-950 to-slate-900 border-red-900'; // Default Red

  const badgeBgClass =
    mainTheme === 'orange'
      ? 'bg-gradient-to-r from-orange-600 to-amber-600'
      : mainTheme === 'dark'
      ? 'bg-gradient-to-r from-slate-800 to-slate-700 text-amber-400'
      : mainTheme === 'light'
      ? 'bg-slate-800 text-amber-400'
      : 'bg-gradient-to-r from-red-600 to-rose-700'; // Default Red

  return (
    <div className={`${barBgClass} text-white flex items-center overflow-hidden shadow-sm font-hindi border-b my-2 rounded-2xl`}>
      {/* Solid Badge */}
      <div className={`${badgeBgClass} text-white font-black text-xs px-4 py-2.5 flex items-center gap-1.5 shrink-0 z-10 shadow-md uppercase tracking-wider`}>
        <Zap className="w-4 h-4 fill-amber-300 animate-pulse text-amber-300" />
        <span>BREAKING NEWS</span>
      </div>

      {/* Smooth Marquee Ticker with Hover Pause */}
      <div className="flex-1 overflow-hidden py-1.5 px-2">
        {React.createElement(
          'marquee',
          {
            scrollamount: 5,
            behavior: 'scroll',
            direction: 'left',
            onMouseOver: (e: any) => e.currentTarget?.stop?.(),
            onMouseOut: (e: any) => e.currentTarget?.start?.(),
            className: 'text-xs sm:text-sm font-bold text-white tracking-wide',
          },
          displayHeadlines.map((news, idx) => (
            <span key={news.id || idx} className="inline-flex items-center gap-3 mr-8">
              {/* Optional Thumbnail Image */}
              {news.imageUrl && (
                <img
                  src={news.imageUrl}
                  alt={news.title}
                  className="w-6 h-6 rounded-md object-cover inline-block border border-amber-400/40"
                />
              )}

              {/* Location Badge */}
              {news.place && (
                <span className="bg-amber-500/20 text-amber-300 border border-amber-400/30 px-2 py-0.5 rounded-md text-[10px] font-black flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-amber-400" />
                  {typeof news.place === 'object' ? news.place.nameHindi || news.place.name || '' : String(news.place)}
                </span>
              )}

              {/* Category Badge */}
              {news.category && (
                <span className="bg-white/10 text-white px-2 py-0.5 rounded-md text-[10px] font-bold uppercase">
                  {typeof news.category === 'object'
                    ? news.category.nameHindi || news.category.name || 'ब्रेकिंग'
                    : String(news.category)}
                </span>
              )}

              {/* Title Link or Text */}
              {news.slug ? (
                <Link
                  to={`/news/${news.slug}`}
                  className="hover:text-amber-300 transition duration-200"
                >
                  {news.title}
                </Link>
              ) : (
                <span>{news.title}</span>
              )}

              <span className="text-amber-400 font-black ml-2">■</span>
            </span>
          ))
        )}
      </div>
    </div>
  );
};
