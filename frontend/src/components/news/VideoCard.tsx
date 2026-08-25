import React from 'react';
import { Link } from 'react-router-dom';
import { VideoItem } from '../../types';
import { NewsImage } from '../common/NewsImage';
import { Play, Clock } from 'lucide-react';

export interface VideoCardProps {
  video: VideoItem;
}

export const VideoCard: React.FC<VideoCardProps> = ({ video }) => {
  const imageUrl =
    (typeof video.thumbnail === 'string'
      ? video.thumbnail
      : video.thumbnail?.deliveryUrl || video.thumbnail?.url) ||
    (video as any).imageUrl ||
    (video as any).image;

  return (
    <article className="flex flex-col bg-slate-900 text-white rounded-xl border border-slate-800 shadow-md hover:shadow-lg transition duration-300 overflow-hidden group">
      <Link to={`/videos`} className="relative block overflow-hidden aspect-16/9 bg-slate-950">
        <NewsImage
          src={imageUrl}
          alt={video.title}
          aspectRatio="none"
          className="w-full h-full opacity-90 group-hover:opacity-100 group-hover:scale-105 transition duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-center justify-center">
          <div className="w-12 h-12 rounded-full bg-red-600/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 group-hover:bg-red-600 transition duration-300">
            <Play className="w-6 h-6 fill-white ml-0.5" />
          </div>
        </div>
        {video.duration && (
          <span className="absolute bottom-2 right-2 bg-slate-950/80 text-white text-[10px] font-bold px-2 py-0.5 rounded-sm">
            {Math.floor(video.duration / 60)}:{String(video.duration % 60).padStart(2, '0')}
          </span>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <h3 className="text-sm font-extrabold text-white line-clamp-2 group-hover:text-red-400 transition leading-snug mb-2 font-hindi">
          <Link to={`/videos`}>{video.title}</Link>
        </h3>

        <div className="mt-auto flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            {video.publishedAt ? new Date(video.publishedAt).toLocaleDateString('hi-IN') : 'हाल ही में'}
          </span>
        </div>
      </div>
    </article>
  );
};
