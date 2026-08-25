import React from 'react';
import { Link } from 'react-router-dom';
import { VideoItem } from '../../types';
import { VideoCard } from './VideoCard';
import { Play, ArrowRight } from 'lucide-react';

export interface VideoSectionProps {
  videos: VideoItem[];
}

export const VideoSection: React.FC<VideoSectionProps> = ({ videos }) => {
  if (!videos || videos.length === 0) return null;

  return (
    <section className="bg-slate-950 text-white rounded-2xl p-6 sm:p-8 my-8 shadow-xl border border-slate-800">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-red-600 flex items-center justify-center text-white">
            <Play className="w-4 h-4 fill-white ml-0.5" />
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white font-hindi">
            वीडियो बुलेटिन (Video News)
          </h2>
        </div>
        <Link
          to="/videos"
          className="text-xs font-bold text-red-400 hover:text-red-300 flex items-center gap-1 transition"
        >
          सभी वीडियो देखें <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.slice(0, 3).map((video) => (
          <VideoCard key={video.id || video._id} video={video} />
        ))}
      </div>
    </section>
  );
};
