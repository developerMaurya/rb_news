import React from 'react';
import { Link } from 'react-router-dom';
import { NewsItem } from '../../types';
import { Clock, Eye, User, Sparkles } from 'lucide-react';

export interface EditorialHeroProps {
  mainHero: NewsItem;
  sidebarStories: NewsItem[];
}

export const EditorialHero: React.FC<EditorialHeroProps> = ({ mainHero, sidebarStories }) => {
  if (!mainHero) return null;

  const imageUrl =
    mainHero.featuredImageUrl ||
    (typeof mainHero.featuredImage === 'string'
      ? mainHero.featuredImage
      : mainHero.featuredImage?.deliveryUrl || mainHero.featuredImage?.url) ||
    mainHero.imageUrl ||
    mainHero.image;

  const categoryName = mainHero.category?.nameHindi || mainHero.category?.name || 'प्रमुख समाचार';
  const categorySlug = mainHero.category?.slug || '';
  const authorName = mainHero.author?.displayName || 'प्रधान संपादक';

  return (
    <section className="bg-white border-b-2 border-stone-900 pb-8 pt-4 mb-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left 8 Columns: Asymmetric Headline-First Editorial Lead */}
        <div className="lg:col-span-8 space-y-4 lg:border-r border-stone-200 lg:pr-8">
          <div className="flex items-center gap-2">
            {mainHero.isBreaking && (
              <span className="bg-red-600 text-white text-[10px] font-black px-2.5 py-0.5 rounded uppercase tracking-widest animate-pulse">
                ब्रेकिंग
              </span>
            )}
            <Link
              to={`/category/${categorySlug}`}
              className="text-xs font-black text-slate-900 hover:text-red-600 uppercase tracking-wider"
            >
              {categoryName}
            </Link>
          </div>

          {/* 42px Headline First */}
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 leading-tight font-serif-hindi tracking-tight hover:text-red-700 transition">
            <Link to={`/news/${mainHero.slug}`}>{mainHero.title}</Link>
          </h2>

          {/* Editorial Excerpt */}
          {(mainHero.summary || mainHero.shortDescription) && (
            <p className="text-base sm:text-lg text-slate-700 leading-relaxed font-serif-hindi border-l-4 border-slate-900 pl-4 py-1">
              {mainHero.summary || mainHero.shortDescription}
            </p>
          )}

          {/* Author & Timestamp Bar */}
          <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-slate-500 py-1 border-y border-stone-100">
            <span className="flex items-center gap-1 text-slate-900">
              <User className="w-3.5 h-3.5 text-slate-700" />
              {authorName}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {mainHero.publishedAt ? new Date(mainHero.publishedAt).toLocaleDateString('hi-IN') : 'आज'}
            </span>
            {mainHero.viewCount !== undefined && (
              <span className="flex items-center gap-1 text-slate-400">
                <Eye className="w-3.5 h-3.5" />
                {mainHero.viewCount} पाठकों ने देखा
              </span>
            )}
          </div>

          {/* Hero Media Canvas */}
          {imageUrl && (
            <Link to={`/news/${mainHero.slug}`} className="block relative aspect-16/9 overflow-hidden bg-stone-100 rounded-lg group">
              <img
                src={imageUrl}
                alt={mainHero.title}
                className="w-full h-full object-cover group-hover:scale-103 transition duration-500"
              />
            </Link>
          )}
        </div>

        {/* Right 4 Columns: "इस क्षण की 5 बड़ी खबरें" Numbered Live Timeline */}
        <div className="lg:col-span-4 space-y-4">
          <div className="flex items-center justify-between border-b-2 border-stone-900 pb-2">
            <h3 className="text-base font-black text-slate-900 font-serif-hindi flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-red-600" />
              इस क्षण की बड़ी खबरें
            </h3>
          </div>

          <div className="divide-y divide-stone-200">
            {sidebarStories.slice(0, 5).map((item, idx) => (
              <div key={item.id || item._id || idx} className="py-3 flex items-start gap-3.5 group">
                <span className="text-2xl font-black text-slate-400 group-hover:text-slate-900 transition font-serif-hindi shrink-0 w-6">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 group-hover:text-red-600 transition line-clamp-2 leading-snug font-serif-hindi">
                    <Link to={`/news/${item.slug}`}>{item.title}</Link>
                  </h4>
                  <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-1">
                    <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                    <span>{item.publishedAt ? new Date(item.publishedAt).toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' }) : 'हाल ही में'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
