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
import { MapPin, Navigation } from 'lucide-react';

export const DistrictNewsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);

  const { data: tehsilsData } = useQuery({
    queryKey: ['tehsilsList', slug],
    queryFn: () => locationApi.getTehsils({ districtSlug: slug }),
    enabled: !!slug,
    staleTime: 1000 * 60 * 15,
  });

  const { data: newsFeedData, isLoading, isError, refetch } = useQuery({
    queryKey: ['districtFeed', slug, page],
    queryFn: () => feedApi.getDistrictFeed(slug!, { page, limit: 12 }),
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
  const tehsils = tehsilsData?.data || [];
  const trendingList = trendingData?.data?.trendingNews || [];

  const districtName = slug ? slug.replace(/-/g, ' ').toUpperCase() : 'जिला';

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto">
      <SEOHead title={`${districtName} जिला समाचार`} description={`${districtName} की लोकल खबरें पढ़ें।`} />

      <LocationBreadcrumb district={{ name: districtName, slug: slug || '' }} />

      <div className="bg-gradient-to-r from-red-700 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex items-center gap-2 text-xs font-bold text-red-200 uppercase tracking-widest mb-1.5">
          <MapPin className="w-4 h-4 text-red-400" />
          जिला समाचार (District News)
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight capitalize">
          {districtName}
        </h1>
      </div>

      {/* Tehsil Links Navigation Bar */}
      {tehsils.length > 0 && (
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-2">
          <h3 className="text-xs font-black text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
            <Navigation className="w-4 h-4 text-red-600" />
            तहसील क्षेत्र चुनें (Select Tehsil):
          </h3>
          <div className="flex flex-wrap gap-2 pt-1">
            {tehsils.map((t: any) => (
              <Link
                key={t.slug}
                to={`/tehsil/${t.slug}`}
                className="text-xs font-bold bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-700 px-3 py-1.5 rounded-lg transition border border-slate-200"
              >
                {t.hindiName || t.name}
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
            <ErrorState title="जिला समाचार लोड नहीं हो सके" onRetry={refetch} />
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
