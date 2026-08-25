import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { TrendingUp, ChevronLeft, ChevronRight } from 'lucide-react';

export const TrendingHashtagBar: React.FC = () => {
  const scrollRef = useRef<HTMLDivElement>(null);

  const hashtags = [
    { name: 'News', query: 'news' },
    { name: 'news', query: 'news' },
    { name: 'update', query: 'update' },
    { name: 'Braeking News', query: 'breaking' },
    { name: 'current news', query: 'current' },
    { name: 'Breaking', query: 'breaking' },
    { name: 'Breaking News', query: 'breaking' },
    { name: 'Local News', query: 'local' },
    { name: 'news update', query: 'update' },
    { name: 'breaking news', query: 'breaking' },
    { name: '#breaking', query: 'breaking' },
  ];

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -200 : 200;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-white border-b border-slate-200/80 py-2 px-3 my-2 shadow-2xs font-hindi">
      <div className="max-w-7xl mx-auto flex items-center gap-2 sm:gap-3">
        {/* Left Badge: Red Circle Icon + Trending News Label */}
        <div className="flex items-center gap-2 bg-white px-2 py-1 rounded-full border border-slate-200 shrink-0">
          <div className="w-6 h-6 rounded-full bg-[#cc0000] text-white flex items-center justify-center shadow-xs">
            <TrendingUp className="w-3.5 h-3.5" />
          </div>
          <span className="text-[11px] font-black text-[#cc0000] hidden xs:inline tracking-tight">
            ट्रेंडिंग न्यूज
          </span>
        </div>

        {/* Scroll Left Button */}
        <button
          onClick={() => handleScroll('left')}
          className="p-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition shrink-0"
          title="पिछे देखें"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Hashtags Horizontal Track */}
        <div
          ref={scrollRef}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 flex-1 scroll-smooth"
        >
          {hashtags.map((tag, idx) => (
            <Link
              key={idx}
              to={`/news?search=${encodeURIComponent(tag.query)}`}
              className="text-[11px] sm:text-xs font-extrabold text-slate-700 hover:text-[#cc0000] bg-white hover:bg-red-50 px-3.5 py-1 rounded-full border border-slate-200 hover:border-red-200 transition shrink-0 whitespace-nowrap shadow-2xs"
            >
              {tag.name.startsWith('#') ? tag.name : `# ${tag.name}`}
            </Link>
          ))}
        </div>

        {/* Scroll Right Button */}
        <button
          onClick={() => handleScroll('right')}
          className="p-1 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition shrink-0"
          title="आगे देखें"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
