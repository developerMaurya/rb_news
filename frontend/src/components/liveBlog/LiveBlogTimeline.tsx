import React from 'react';
import { LiveBlogPost } from '../../types';
import { formatHindiDate } from '../../utils/dateFormatter';
import { sanitizeHtml } from '../../utils/sanitizer';
import { Pin, Clock, User } from 'lucide-react';
import { NewsImage } from '../common/NewsImage';

export interface LiveBlogTimelineProps {
  posts: LiveBlogPost[];
}

export const LiveBlogTimeline: React.FC<LiveBlogTimelineProps> = ({ posts }) => {
  if (!posts || posts.length === 0) {
    return (
      <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center font-hindi text-slate-500 text-xs">
        अभी तक कोई लाइव अपडेट पोस्ट नहीं किया गया है।
      </div>
    );
  }

  return (
    <div className="space-y-6 font-hindi">
      {posts.map((post, index) => {
        const isPinned = post.isPinned;
        const authorName = post.author?.displayName || 'जन संवाद रिपोर्टर';

        return (
          <div
            key={post.id || post._id || index}
            className={`relative pl-6 sm:pl-8 border-l-2 ${
              isPinned ? 'border-amber-500 bg-amber-50/40 p-4 sm:p-6 rounded-2xl border-2' : 'border-slate-200 pb-6'
            }`}
          >
            {/* Timeline Dot Indicator */}
            <div
              className={`absolute -left-[9px] top-1.5 w-4 h-4 rounded-full border-2 ${
                isPinned
                  ? 'bg-amber-500 border-amber-600 shadow-md'
                  : index === 0
                  ? 'bg-red-600 border-red-700 animate-pulse'
                  : 'bg-slate-400 border-white'
              }`}
            />

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-2xs space-y-3">
              {/* Header Meta: Time, Pinned Badge, Author */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-md flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-red-600" />
                    {formatHindiDate(post.publishedAt || post.createdAt, true)}
                  </span>

                  {isPinned && (
                    <span className="bg-amber-500 text-white font-black px-2 py-0.5 rounded-md text-[11px] flex items-center gap-1">
                      <Pin className="w-3 h-3 fill-white" />
                      पिन की गई जानकारी
                    </span>
                  )}
                </div>

                <span className="flex items-center gap-1 font-semibold text-slate-600">
                  <User className="w-3.5 h-3.5 text-slate-400" />
                  {authorName}
                </span>
              </div>

              {/* Title */}
              {post.title && (
                <h4 className="text-base sm:text-lg font-black text-slate-900 leading-snug">
                  {post.title}
                </h4>
              )}

              {/* Sanitized HTML Body */}
              <div
                className="prose prose-sm max-w-none text-slate-800 leading-relaxed font-medium space-y-2"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(post.content) }}
              />

              {/* Media Embeds */}
              {post.media && post.media.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {post.media.map((m: any, mIdx: number) => {
                    const mUrl = typeof m === 'string' ? m : m.deliveryUrl || m.url || m.thumbnailUrl;
                    return (
                      <div key={mIdx} className="overflow-hidden rounded-xl border border-slate-200 aspect-16/9">
                        <NewsImage src={mUrl} alt="लाइव अपडेट चित्र" aspectRatio="none" className="w-full h-full object-cover" />
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};
