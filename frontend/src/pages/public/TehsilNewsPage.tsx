import React from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { feedApi } from '../../api/feed.api';
import { homeApi } from '../../api/home.api';
import { LocationBreadcrumb } from '../../components/news/LocationBreadcrumb';
import { NewsGrid } from '../../components/news/NewsGrid';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { Pagination } from '../../components/common/Pagination';
import { SectionSkeleton } from '../../components/common/SectionSkeletons';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { Navigation } from 'lucide-react';

export const TehsilNewsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);

  const { data: newsFeedData, isLoading, isError, refetch } = useQuery({
    queryKey: ['tehsilFeed', slug, page],
    queryFn: () => feedApi.getTehsilFeed(slug!, { page, limit: 12 }),
    enabled: !!slug,
    staleTime: 1000 * 60 * 3,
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

  const newsList = newsFeedData?.data || [];
  const paginationMeta = newsFeedData?.pagination;
  const trendingList = trendingData?.data?.trendingNews || [];

  const tehsilName = slug ? slug.replace(/-/g, ' ').toUpperCase() : 'तहसील';

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto">
      <SEOHead title={`${tehsilName} लोकल समाचार`} description={`${tehsilName} क्षेत्र की स्थानीय खबरें।`} />

      <LocationBreadcrumb tehsil={{ name: tehsilName, slug: slug || '' }} />

      <div className="bg-gradient-to-r from-red-700 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex items-center gap-2 text-xs font-bold text-red-200 uppercase tracking-widest mb-1.5">
          <Navigation className="w-4 h-4 text-red-400" />
          तहसील समाचार (Local Tehsil News)
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight capitalize">
          {tehsilName}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {isLoading ? (
            <SectionSkeleton />
          ) : isError ? (
            <ErrorState title="तहसील समाचार लोड नहीं हो सके" onRetry={refetch} />
          ) : (
            <>
              <NewsGrid newsList={newsList} columns={2} />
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
