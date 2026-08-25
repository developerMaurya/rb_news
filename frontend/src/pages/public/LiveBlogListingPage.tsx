import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { liveBlogApi } from '../../api/liveBlog.api';
import { homeApi } from '../../api/home.api';
import { LiveBlogCard } from '../../components/liveBlog/LiveBlogCard';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { Pagination } from '../../components/common/Pagination';
import { SectionSkeleton } from '../../components/common/SectionSkeletons';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { Radio } from 'lucide-react';

export const LiveBlogListingPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);

  const { data: liveBlogsData, isLoading, isError, refetch } = useQuery({
    queryKey: ['liveBlogsList', page],
    queryFn: () => liveBlogApi.getLiveBlogs({ page, limit: 12 }),
    staleTime: 1000 * 60 * 2,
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

  const blogsList = liveBlogsData?.data || [];
  const paginationMeta = liveBlogsData?.pagination;
  const trendingList = trendingData?.data?.trendingNews || [];

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto">
      <SEOHead
        title="लाइव ब्लॉग - Jan Samvad Live Coverage"
        description="जन संवाद लाइव ब्लॉग - मुख्य घटनाओं का पल-पल का सीधा प्रसारण एवं सटीक कवरेज।"
      />

      <div className="bg-gradient-to-r from-red-700 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex items-center gap-2 text-xs font-bold text-red-200 uppercase tracking-widest mb-1.5">
          <Radio className="w-4 h-4 text-red-400 animate-pulse" />
          सीधा प्रसारण (Live Coverage)
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">
          लाइव ब्लॉग कवरेज (Live Blogs)
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {isLoading ? (
            <SectionSkeleton />
          ) : isError ? (
            <ErrorState title="लाइव ब्लॉग लोड नहीं हो सके" onRetry={refetch} />
          ) : blogsList.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 text-xs">
              वर्तमान में कोई लाइव ब्लॉग उपलब्ध नहीं है।
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {blogsList.map((blog) => (
                  <LiveBlogCard key={blog.id || blog._id} blog={blog} />
                ))}
              </div>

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
