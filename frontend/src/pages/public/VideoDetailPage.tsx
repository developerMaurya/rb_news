import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { videoApi } from '../../api/video.api';
import { homeApi } from '../../api/home.api';
import { VideoPlayer } from '../../components/media/VideoPlayer';
import { VideoCard } from '../../components/news/VideoCard';
import { ShareButtons } from '../../components/news/ShareButtons';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { formatHindiDate } from '../../utils/dateFormatter';
import { sanitizeHtml } from '../../utils/sanitizer';
import { Clock, User } from 'lucide-react';

export const VideoDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const { data: videoData, isLoading, isError, refetch } = useQuery({
    queryKey: ['videoDetail', slug],
    queryFn: () => videoApi.getVideoNewsBySlug(slug!),
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
  });

  const { data: relatedVideosData } = useQuery({
    queryKey: ['relatedVideosList'],
    queryFn: () => videoApi.getVideoNewsList({ limit: 4 }),
    staleTime: 1000 * 60 * 10,
  });

  const { data: trendingData } = useQuery({
    queryKey: ['trendingSidebar'],
    queryFn: () => homeApi.getHomepageData(),
    staleTime: 1000 * 60 * 10,
  });

  if (isLoading) return <PageLoader message="वीडियो लोड हो रहा है..." />;
  if (isError || !videoData?.data) {
    return (
      <div className="max-w-4xl mx-auto py-12 font-hindi">
        <ErrorState title="404 - वीडियो उपलब्ध नहीं है" onRetry={refetch} />
      </div>
    );
  }

  const video = videoData.data;
  const relatedVideos = relatedVideosData?.data || [];
  const trendingList = trendingData?.data?.trendingNews || [];

  const posterUrl =
    typeof video.thumbnail === 'string'
      ? video.thumbnail
      : video.thumbnail?.deliveryUrl || video.thumbnail?.url;

  // JSON-LD VideoObject Structured Data
  const jsonLdData = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.description || video.title,
    thumbnailUrl: [posterUrl],
    uploadDate: video.publishedAt,
    contentUrl: video.videoUrl,
  };

  return (
    <div className="space-y-8 font-hindi max-w-7xl mx-auto">
      <SEOHead
        title={`${video.title} - जन संवाद वीडियो`}
        description={video.description}
        ogImage={posterUrl}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdData) }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-slate-950 p-6 sm:p-8 rounded-2xl border border-slate-800 text-white space-y-5 shadow-xl">
            <VideoPlayer videoUrl={video.videoUrl} posterUrl={posterUrl} title={video.title} />

            <h1 className="text-2xl sm:text-3xl font-black leading-tight text-white">
              {video.title}
            </h1>

            <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-y border-slate-800 text-xs text-slate-400">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <User className="w-4 h-4 text-red-500" />
                  जन संवाद वीडियो टीम
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-slate-500" />
                  {formatHindiDate(video.publishedAt, true)}
                </span>
              </div>

              <ShareButtons title={video.title} />
            </div>

            {video.description && (
              <div
                className="prose prose-invert max-w-none text-slate-300 text-sm leading-relaxed font-medium space-y-2 pt-2"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(video.description) }}
              />
            )}
          </div>

          {/* Related Videos */}
          {relatedVideos.length > 0 && (
            <section className="space-y-4 pt-4 border-t border-slate-200">
              <h3 className="text-xl font-black text-slate-900 border-b-2 border-red-600 pb-1">
                संबंधित वीडियो (Related Videos)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {relatedVideos.map((v) => (
                  <VideoCard key={v.id || v._id} video={v} />
                ))}
              </div>
            </section>
          )}
        </div>

        <div>{trendingList.length > 0 && <TrendingWidget items={trendingList} />}</div>
      </div>
    </div>
  );
};
