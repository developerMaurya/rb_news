import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { NewsItem } from '../../types';
import { NewsImage } from '../common/NewsImage';
import { getNewsImageUrl } from '../../utils/imageHelper';
import { Zap, Clock, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

export interface JanSamvadHeroProps {
  heroItems: NewsItem[];
}

export const JanSamvadHero: React.FC<JanSamvadHeroProps> = ({ heroItems }) => {
  const [activeIndex, setActiveIndex] = useState(0);

  const slides = heroItems && heroItems.length > 0 ? heroItems.slice(0, 6) : [];

  // Auto slide change every 6s
  useEffect(() => {
    if (slides.length <= 1) return;
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [slides.length]);

  if (slides.length === 0) return null;

  const currentSlide = slides[activeIndex] || slides[0];
  const imageUrl = getNewsImageUrl(currentSlide, activeIndex);
  const categoryName = currentSlide.category?.nameHindi || currentSlide.category?.name || 'तकनीक एवं ऑटो';
  const categorySlug = currentSlide.category?.slug || 'technology';

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section className="bg-white my-3 font-hindi">
      {/* Hero Banner Container with Medium Height (h-[360px] md:h-[400px] lg:h-[420px]) */}
      <div className="relative rounded-3xl overflow-hidden shadow-md group h-[360px] sm:h-[400px] lg:h-[420px] flex flex-col justify-end bg-slate-900 border border-slate-200">
        <NewsImage
          src={imageUrl}
          alt={currentSlide.title}
          aspectRatio="none"
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition duration-700"
        />

        {/* Dark Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/25 z-10" />

        {/* Carousel Left/Right Control Arrows */}
        <button
          onClick={handlePrev}
          className="absolute left-3 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full bg-black/40 hover:bg-[#cc0000] border border-white/20 text-white flex items-center justify-center transition shadow-md opacity-80 hover:opacity-100"
          title="पिछली खबर"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          onClick={handleNext}
          className="absolute right-20 sm:right-24 top-1/2 -translate-y-1/2 z-30 w-8 h-8 rounded-full bg-black/40 hover:bg-[#cc0000] border border-white/20 text-white flex items-center justify-center transition shadow-md opacity-80 hover:opacity-100"
          title="अगली खबर"
        >
          <ChevronRight className="w-4 h-4" />
        </button>

        {/* Right Embedded Vertical 6-Thumbnail Strip */}
        <div className="absolute right-3 top-3 bottom-3 z-30 hidden sm:flex flex-col gap-1.5 w-16 md:w-20 justify-center">
          {slides.map((item, idx) => {
            const thumbUrl = getNewsImageUrl(item, idx);
            const isActive = idx === activeIndex;

            return (
              <button
                key={item.id || item._id || idx}
                onClick={() => setActiveIndex(idx)}
                className={`relative w-full aspect-16/10 rounded-lg overflow-hidden border-2 transition-all duration-300 shadow-md ${
                  isActive
                    ? 'border-[#cc0000] ring-2 ring-red-600/50 scale-105 opacity-100 z-10'
                    : 'border-white/40 opacity-70 hover:opacity-100 hover:border-white'
                }`}
                title={item.title}
              >
                <NewsImage src={thumbUrl} alt={item.title} aspectRatio="none" className="w-full h-full object-cover" />
              </button>
            );
          })}
        </div>

        {/* Main Content Overlay */}
        <div className="relative z-20 p-5 sm:p-7 space-y-2.5 pr-20 sm:pr-28 max-w-4xl">
          {/* Badges Row */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="bg-[#cc0000] text-white text-[10px] sm:text-[11px] font-black px-3 py-0.5 sm:py-1 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-md">
              <Zap className="w-3 h-3 fill-white" /> BREAKING
            </span>
            <Link
              to={`/category/${categorySlug}`}
              className="bg-black/40 hover:bg-black/60 text-white text-[10px] sm:text-[11px] font-extrabold px-3 py-0.5 sm:py-1 rounded-full uppercase backdrop-blur-md transition border border-white/20 shadow-sm"
            >
              {categoryName}
            </Link>
            <span className="text-[10px] sm:text-[11px] text-slate-300 font-semibold flex items-center gap-1 bg-black/40 px-2.5 py-0.5 sm:py-1 rounded-full border border-white/10 backdrop-blur-md">
              <Clock className="w-3 h-3 text-slate-300" />
              1 दिन पहले
            </span>
          </div>

          {/* Headline Title */}
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-white leading-snug font-baloo tracking-tight drop-shadow-md line-clamp-2">
            <Link to={`/news/${currentSlide.slug}`} className="hover:text-red-300 transition">
              {currentSlide.title}
            </Link>
          </h1>

          {/* Short Description Paragraph */}
          {currentSlide.summary && (
            <p className="text-xs sm:text-sm text-slate-200 line-clamp-2 leading-relaxed max-w-2xl font-medium drop-shadow-xs">
              {currentSlide.summary}
            </p>
          )}

          {/* Bottom-Left "पूरी खबर पढ़ें >" Pill Button */}
          <div className="pt-1">
            <Link
              to={`/news/${currentSlide.slug}`}
              className="inline-flex items-center gap-2 bg-[#cc0000] hover:bg-red-700 text-white text-xs font-black px-5 py-2 rounded-full transition-all duration-200 shadow-md hover:shadow-red-900/50 hover:scale-105 tracking-wide"
            >
              <span>पूरी खबर पढ़ें</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
