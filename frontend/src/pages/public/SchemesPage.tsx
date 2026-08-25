import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { schemesApi } from '../../api/schemes.api';
import { homeApi } from '../../api/home.api';
import { SchemeCard } from '../../components/news/SchemeCard';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { Pagination } from '../../components/common/Pagination';
import { SectionSkeleton } from '../../components/common/SectionSkeletons';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { Landmark } from 'lucide-react';

export const SchemesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);

  const { data: schemesData, isLoading, isError, refetch } = useQuery({
    queryKey: ['schemesList', page],
    queryFn: () => schemesApi.getSchemes({ page, limit: 12 }),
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

  const schemesList = schemesData?.data || [];
  const paginationMeta = schemesData?.pagination;
  const trendingList = trendingData?.data?.trendingNews || [];

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto">
      <SEOHead
        title="सरकारी योजनाएं - Govt Welfare Schemes"
        description="जन संवाद पर केंद्र एवं राज्य सरकार की प्रमुख जन कल्याणकारी योजनाओं की विस्तृत जानकारी।"
      />

      <div className="bg-gradient-to-r from-amber-700 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex items-center gap-2 text-xs font-bold text-amber-200 uppercase tracking-widest mb-1.5">
          <Landmark className="w-4 h-4 text-amber-400" />
          जन कल्याणकारी योजनाएं (Sarkari Yojana)
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">
          सरकारी योजनाएं एवं लाभ जानकारी
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {isLoading ? (
            <SectionSkeleton />
          ) : isError ? (
            <ErrorState title="योजनाएं लोड नहीं हो सकीं" onRetry={refetch} />
          ) : schemesList.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 text-xs">
              वर्तमान में कोई सरकारी योजना उपलब्ध नहीं है।
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {schemesList.map((scheme) => (
                  <SchemeCard key={scheme.id || scheme._id} scheme={scheme} />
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
