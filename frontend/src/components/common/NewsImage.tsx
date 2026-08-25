import React, { useState } from 'react';
import { Newspaper } from 'lucide-react';
import { clsx } from 'clsx';
import { CURATED_NEWS_FALLBACKS } from '../../utils/imageHelper';

export interface NewsImageProps {
  src?: string;
  alt: string;
  className?: string;
  aspectRatio?: 'aspect-16/9' | 'aspect-4/3' | 'aspect-3/4' | 'aspect-square' | 'aspect-video' | 'none';
  objectFit?: 'object-cover' | 'object-contain' | 'object-fill';
}

export const NewsImage: React.FC<NewsImageProps> = ({
  src,
  alt,
  className,
  aspectRatio = 'aspect-16/9',
  objectFit = 'object-cover',
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fallback = CURATED_NEWS_FALLBACKS[0];
  const finalSrc = !src || src.trim() === '' || hasError ? fallback : src;

  return (
    <div
      className={clsx(
        'relative overflow-hidden bg-slate-100 flex items-center justify-center',
        aspectRatio !== 'none' ? aspectRatio : '',
        className,
      )}
    >
      {isLoading && (
        <div className="absolute inset-0 bg-[#2C3E70]/10 animate-pulse flex flex-col items-center justify-center p-4">
          <Newspaper className="w-8 h-8 text-[#2C3E70] animate-bounce mb-1" />
          <span className="text-[10px] font-black uppercase text-[#2C3E70]">जन संवाद</span>
        </div>
      )}

      <img
        src={finalSrc}
        alt={alt || 'जन संवाद समाचार'}
        loading="lazy"
        onLoad={() => setIsLoading(false)}
        onError={() => {
          setHasError(true);
          setIsLoading(false);
        }}
        className={clsx(
          'w-full h-full transition-all duration-500 ease-out',
          objectFit,
          isLoading ? 'opacity-0 scale-95' : 'opacity-100 scale-100',
        )}
      />
    </div>
  );
};
