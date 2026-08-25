import React from 'react';

export interface VideoPlayerProps {
  videoUrl?: string;
  posterUrl?: string;
  title: string;
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({ videoUrl, posterUrl, title }) => {
  if (!videoUrl) {
    return (
      <div className="w-full aspect-video bg-slate-900 rounded-2xl flex items-center justify-center text-slate-400 font-hindi text-xs">
        वीडियो फ़ाइल उपलब्ध नहीं है
      </div>
    );
  }

  // Extract YouTube Video ID if youtube URL
  const youtubeMatch = videoUrl.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/,
  );

  if (youtubeMatch && youtubeMatch[1]) {
    const embedUrl = `https://www.youtube-nocookie.com/embed/${youtubeMatch[1]}?autoplay=0&rel=0`;
    return (
      <div className="w-full aspect-video overflow-hidden rounded-2xl bg-black shadow-lg">
        <iframe
          src={embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="w-full h-full border-0"
        />
      </div>
    );
  }

  // Fallback Native HTML5 Video Player
  return (
    <div className="w-full aspect-video overflow-hidden rounded-2xl bg-black shadow-lg">
      <video
        controls
        poster={posterUrl}
        className="w-full h-full object-contain"
        preload="metadata"
      >
        <source src={videoUrl} type="video/mp4" />
        आपका ब्राउज़र वीडियो प्लेबैक को सपोर्ट नहीं करता है।
      </video>
    </div>
  );
};
