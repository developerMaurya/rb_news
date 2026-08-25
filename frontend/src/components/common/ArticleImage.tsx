import React from 'react';
import { NewsImage } from './NewsImage';

export interface ArticleImageProps {
  src?: string;
  alt: string;
  caption?: string;
  credit?: string;
}

export const ArticleImage: React.FC<ArticleImageProps> = ({
  src,
  alt,
  caption,
  credit,
}) => {
  return (
    <figure className="my-6 space-y-2">
      <div className="overflow-hidden rounded-2xl shadow-md border border-slate-100 bg-slate-100">
        <NewsImage src={src} alt={alt} aspectRatio="aspect-16/9" className="w-full h-full object-cover" />
      </div>

      {(caption || credit) && (
        <figcaption className="flex items-center justify-between text-xs text-slate-500 px-1 font-hindi">
          {caption && <span className="italic font-medium text-slate-600">फ़ोटो: {caption}</span>}
          {credit && <span className="font-bold text-slate-400 ml-auto">क्रेडिट: {credit}</span>}
        </figcaption>
      )}
    </figure>
  );
};
