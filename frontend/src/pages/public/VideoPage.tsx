import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { videoApi } from '../../api/video.api';
import { homeApi } from '../../api/home.api';
import { VideoCard } from '../../components/news/VideoCard';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { Pagination } from '../../components/common/Pagination';
import { SectionSkeleton } from '../../components/common/SectionSkeletons';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { VideoPlayer } from '../../components/media/VideoPlayer';
import { Play, Video as VideoIcon } from 'lucide-react';

export const VideoPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);

  const { data: videosData, isLoading, isError, refetch } = useQuery({
    queryKey: ['videoNewsList', page],
    queryFn: () => videoApi.getVideoNewsList({ page, limit: 12 }),
    staleTime: 1000 * 60 * 5,
  });

  const { data: trendingData } = useQuery({
    queryKey: ['trendingSidebar'],
    queryFn: () => homeApi.getHomepageData(),
    staleTime: 1000 * 60 * 10,
  });

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(newPage));
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const videosList = videosData?.data || [];
  const paginationMeta = videosData?.pagination;
  const trendingList = trendingData?.data?.trendingNews || [];

  const featuredVideo = videosList[0];
  const gridVideos = videosList.slice(1);

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto">
      <SEOHead
        title="वीडियो बुलेटिन - Jan Samvad Video News"
        description="जन संवाद पर देश और प्रदेश की ताज़ा खबरों के वीडियो बुलेटिन देखें।"
      />

      <div className="bg-gradient-to-r from-red-700 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex items-center gap-2 text-xs font-bold text-red-200 uppercase tracking-widest mb-1.5">
          <Play className="w-4 h-4 text-red-400 fill-red-400" />
          वीडियो बुलेटिन (Video Bulletin)
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">
          वीडियो समाचार एवं बुलेटिन
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {isLoading ? (
            <SectionSkeleton />
          ) : isError ? (
            <ErrorState title="वीडियो समाचार लोड नहीं हो सके" onRetry={refetch} />
          ) : videosList.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 text-xs">
              वर्तमान में कोई वीडियो समाचार उपलब्ध नहीं है।
            </div>
          ) : (
            <>
              {/* Featured Video Player Banner */}
              {featuredVideo && (
                <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 text-white space-y-4 shadow-xl">
                  <span className="inline-flex items-center gap-1.5 bg-red-600 px-3 py-1 rounded-full text-xs font-black uppercase">
                    <VideoIcon className="w-3.5 h-3.5" />
                    मुख्य वीडियो बुलेटिन
                  </span>

                  <VideoPlayer
                    videoUrl={featuredVideo.videoUrl}
                    title={featuredVideo.title}
                  />

                  <h2 className="text-xl sm:text-2xl font-black leading-snug">
                    {featuredVideo.title}
                  </h2>

                  {featuredVideo.description && (
                    <p className="text-xs sm:text-sm text-slate-300 font-medium leading-relaxed line-clamp-2">
                      {featuredVideo.description}
                    </p>
                  )}
                </div>
              )}

              {/* Remaining Video Grid */}
              {gridVideos.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-xl font-black text-slate-900 border-b-2 border-red-600 pb-1">
                    अन्य वीडियो समाचार
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {gridVideos.map((video) => (
                      <VideoCard key={video.id || video._id} video={video} />
                    ))}
                  </div>
                </div>
              )}

              {paginationMeta && (
                <Pagination
                  currentPage={paginationMeta.page}
                  totalPages={paginationMeta.totalPages}
                  totalRecords={paginationMeta.total}
                  onPageChange={handlePageChange}
                />
              )}
            </>
          )}
        </div>

        <div>{trendingList.length > 0 && <TrendingWidget items={trendingList} />}</div>
      </div>
    </div>
  );
};
