import React, { useEffect } from 'react';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { NewsImage } from '../common/NewsImage';

export interface GalleryViewerProps {
  isOpen: boolean;
  images: Array<{ media?: any; caption?: string; altText?: string }>;
  currentIndex: number;
  onClose: () => void;
  onSelectIndex: (index: number) => void;
}

export const GalleryViewer: React.FC<GalleryViewerProps> = ({
  isOpen,
  images = [],
  currentIndex,
  onClose,
  onSelectIndex,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft') onSelectIndex(Math.max(0, currentIndex - 1));
      if (e.key === 'ArrowRight') onSelectIndex(Math.min(images.length - 1, currentIndex + 1));
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, currentIndex, images.length, onClose, onSelectIndex]);

  if (!isOpen || images.length === 0) return null;

  const currentImage = images[currentIndex] || images[0];
  const imageUrl =
    typeof currentImage.media === 'string'
      ? currentImage.media
      : currentImage.media?.deliveryUrl || currentImage.media?.url || currentImage.media?.thumbnailUrl;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 font-hindi">
      {/* Header Bar */}
      <div className="flex items-center justify-between text-white border-b border-slate-800 pb-3">
        <span className="text-xs font-black bg-slate-800 px-3 py-1 rounded-full text-slate-300">
          तस्वीर {currentIndex + 1} / {images.length}
        </span>
        <button
          onClick={onClose}
          className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Main Image Display */}
      <div className="relative flex-1 flex items-center justify-center py-4">
        {currentIndex > 0 && (
          <button
            onClick={() => onSelectIndex(currentIndex - 1)}
            className="absolute left-2 top-1/2 -translate-y-1/2 bg-slate-900/80 hover:bg-slate-800 text-white p-3 rounded-full shadow-xl z-10 transition border border-slate-700"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <div className="max-w-4xl max-h-[70vh] overflow-hidden rounded-xl bg-black flex items-center justify-center">
          <NewsImage
            src={imageUrl}
            alt={currentImage.caption || 'फोटो'}
            aspectRatio="none"
            objectFit="object-contain"
            className="max-w-full max-h-[70vh]"
          />
        </div>

        {currentIndex < images.length - 1 && (
          <button
            onClick={() => onSelectIndex(currentIndex + 1)}
            className="absolute right-2 top-1/2 -translate-y-1/2 bg-slate-900/80 hover:bg-slate-800 text-white p-3 rounded-full shadow-xl z-10 transition border border-slate-700"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        )}
      </div>

      {/* Caption & Thumbnail Strip */}
      <div className="space-y-3 pt-2 text-center text-white">
        {currentImage.caption && (
          <p className="text-xs sm:text-sm font-medium text-slate-200 max-w-xl mx-auto italic">
            {currentImage.caption}
          </p>
        )}

        <div className="flex items-center justify-center gap-2 overflow-x-auto no-scrollbar py-1">
          {images.map((img, idx) => {
            const thumbUrl =
              typeof img.media === 'string'
                ? img.media
                : img.media?.thumbnailUrl || img.media?.deliveryUrl || img.media?.url;
            const isSelected = idx === currentIndex;
            return (
              <button
                key={idx}
                onClick={() => onSelectIndex(idx)}
                className={`w-12 h-12 rounded-lg overflow-hidden shrink-0 border-2 transition ${
                  isSelected ? 'border-red-600 scale-105 shadow-md' : 'border-slate-700 opacity-60 hover:opacity-100'
                }`}
              >
                <NewsImage src={thumbUrl} alt="thumbnail" aspectRatio="none" className="w-full h-full object-cover" />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
