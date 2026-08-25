import React from 'react';
import { Link } from 'react-router-dom';
import { GalleryItem } from '../../types';
import { NewsImage } from '../common/NewsImage';
import { Images, Clock } from 'lucide-react';

export interface GalleryCardProps {
  gallery: GalleryItem;
}

export const GalleryCard: React.FC<GalleryCardProps> = ({ gallery }) => {
  const imageUrl =
    (typeof gallery.coverImage === 'string'
      ? gallery.coverImage
      : gallery.coverImage?.deliveryUrl || gallery.coverImage?.url) ||
    (gallery as any).imageUrl ||
    (gallery as any).image;

  const photoCount = gallery.images?.length || 1;

  return (
    <article className="flex flex-col bg-white rounded-xl border border-slate-200 shadow-2xs hover:shadow-md transition duration-300 overflow-hidden group">
      <Link to={`/galleries`} className="relative block overflow-hidden aspect-16/9 bg-slate-100">
        <NewsImage
          src={imageUrl}
          alt={gallery.title}
          aspectRatio="none"
          className="w-full h-full group-hover:scale-105 transition duration-500"
        />
        <div className="absolute bottom-2 right-2 bg-slate-900/80 text-white text-[11px] font-bold px-2 py-1 rounded-md flex items-center gap-1.5 backdrop-blur-xs">
          <Images className="w-3.5 h-3.5 text-amber-400" />
          <span>{photoCount} फोटो</span>
        </div>
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-sm font-extrabold text-slate-900 line-clamp-2 group-hover:text-red-600 transition leading-snug mb-2 font-hindi">
          <Link to={`/galleries`}>{gallery.title}</Link>
        </h3>

        <div className="mt-auto flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            {gallery.publishedAt ? new Date(gallery.publishedAt).toLocaleDateString('hi-IN') : 'आज'}
          </span>
        </div>
      </div>
    </article>
  );
};
