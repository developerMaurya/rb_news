import React from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { feedApi } from '../../api/feed.api';
import { locationApi } from '../../api/location.api';
import { homeApi } from '../../api/home.api';
import { LocationBreadcrumb } from '../../components/news/LocationBreadcrumb';
import { NewsGrid } from '../../components/news/NewsGrid';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { Pagination } from '../../components/common/Pagination';
import { SectionSkeleton } from '../../components/common/SectionSkeletons';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { MapPin, Building } from 'lucide-react';

export const StateNewsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);

  const { data: districtsData } = useQuery({
    queryKey: ['districtsList', slug],
    queryFn: () => locationApi.getDistricts({ stateSlug: slug }),
    enabled: !!slug,
    staleTime: 1000 * 60 * 15,
  });

  const { data: newsFeedData, isLoading, isError, refetch } = useQuery({
    queryKey: ['stateFeed', slug, page],
    queryFn: () => feedApi.getStateFeed(slug!, { page, limit: 12 }),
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
  const districts = districtsData?.data || [];
  const trendingList = trendingData?.data?.trendingNews || [];

  const stateName = slug ? slug.replace(/-/g, ' ').toUpperCase() : 'राज्य';

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto">
      <SEOHead title={`${stateName} राज्य समाचार`} description={`${stateName} की ताज़ा खबरें पढ़ें जन संवाद पर।`} />

      <LocationBreadcrumb state={{ name: stateName, slug: slug || '' }} />

      <div className="bg-gradient-to-r from-red-700 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex items-center gap-2 text-xs font-bold text-red-200 uppercase tracking-widest mb-1.5">
          <MapPin className="w-4 h-4 text-red-400" />
          राज्य समाचार (State News)
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight capitalize">
          {stateName}
        </h1>
      </div>

      {/* District Links Navigation Bar */}
      {districts.length > 0 && (
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <Building className="w-4 h-4 text-red-600" />
            जिले चुनें (Select District):
          </h3>
          <div className="flex flex-wrap gap-2 pt-1">
            {districts.map((d: any) => (
              <Link
                key={d.slug}
                to={`/district/${d.slug}`}
                className="text-xs font-bold bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-700 px-3 py-1.5 rounded-lg transition border border-slate-200"
              >
                {d.hindiName || d.name}
              </Link>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {isLoading ? (
            <SectionSkeleton />
          ) : isError ? (
            <ErrorState title="राज्य समाचार लोड नहीं हो सके" onRetry={refetch} />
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
