import React from 'react';
import { Link } from 'react-router-dom';
import { GalleryItem } from '../../types';
import { GalleryCard } from './GalleryCard';
import { Images, ArrowRight } from 'lucide-react';

export interface GallerySectionProps {
  galleries: GalleryItem[];
}

export const GallerySection: React.FC<GallerySectionProps> = ({ galleries }) => {
  if (!galleries || galleries.length === 0) return null;

  return (
    <section className="my-8">
      <div className="flex items-center justify-between border-b-2 border-red-600 pb-2 mb-6">
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2 font-hindi">
          <Images className="w-6 h-6 text-red-600" />
          फोटो गैलरी (Photo Gallery)
        </h2>
        <Link
          to="/galleries"
          className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1"
        >
          सभी तस्वीरें देखें <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {galleries.slice(0, 3).map((gallery) => (
          <GalleryCard key={gallery.id || gallery._id} gallery={gallery} />
        ))}
      </div>
    </section>
  );
};
