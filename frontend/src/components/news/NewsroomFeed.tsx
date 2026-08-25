import React from 'react';
import { Link } from 'react-router-dom';
import { NewsItem } from '../../types';
import { Clock, Radio } from 'lucide-react';

export interface NewsroomFeedProps {
  items: NewsItem[];
}

export const NewsroomFeed: React.FC<NewsroomFeedProps> = ({ items }) => {
  if (!items || items.length === 0) return null;

  return (
    <div className="bg-white p-5 rounded-xl border border-stone-200 shadow-xs space-y-4">
      <div className="flex items-center justify-between border-b-2 border-stone-900 pb-2">
        <h3 className="text-base font-black text-slate-900 font-serif-hindi flex items-center gap-2">
          <Radio className="w-4 h-4 text-red-600 animate-pulse" />
          न्यूज़रूम लाइव फ़ीड (Live Timeline)
        </h3>
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-stone-100 px-2 py-0.5 rounded">
          रियल-टाइम
        </span>
      </div>

      <div className="relative border-l-2 border-stone-200 ml-3 pl-4 space-y-5 py-1">
        {items.slice(0, 7).map((news) => {
          const timeStr = news.publishedAt
            ? new Date(news.publishedAt).toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' })
            : '09:42 AM';

          return (
            <div key={news.id || news._id} className="relative group">
              {/* Timeline Tick Dot */}
              <span className="absolute -left-[21px] top-1.5 w-2.5 h-2.5 rounded-full bg-slate-400 group-hover:bg-red-600 transition ring-4 ring-white" />

              <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
                <Clock className="w-3 h-3 text-slate-400" />
                <span className="font-mono text-[11px] text-slate-600">{timeStr}</span>
                {news.category?.name && (
                  <span className="text-[10px] uppercase tracking-wide text-slate-900 font-extrabold bg-stone-100 px-1.5 py-0.5 rounded">
                    {news.category.hindiName || news.category.name}
                  </span>
                )}
              </div>

              <h4 className="text-xs sm:text-sm font-bold text-slate-900 group-hover:text-red-600 transition leading-snug font-serif-hindi">
                <Link to={`/news/${news.slug}`}>{news.title}</Link>
              </h4>
            </div>
          );
        })}
      </div>
    </div>
  );
};
