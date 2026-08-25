import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { jobsApi } from '../../api/jobs.api';
import { homeApi } from '../../api/home.api';
import { JobCard } from '../../components/news/JobCard';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { Pagination } from '../../components/common/Pagination';
import { SectionSkeleton } from '../../components/common/SectionSkeletons';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { Briefcase } from 'lucide-react';

export const JobsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);

  const { data: jobsData, isLoading, isError, refetch } = useQuery({
    queryKey: ['jobsList', page],
    queryFn: () => jobsApi.getJobs({ page, limit: 12 }),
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

  const jobsList = jobsData?.data || [];
  const paginationMeta = jobsData?.pagination;
  const trendingList = trendingData?.data?.trendingNews || [];

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto">
      <SEOHead
        title="सरकारी नौकरियां - Govt Job Vacancies"
        description="जन संवाद पर नवीनतम सरकारी नौकरी, एडमिट कार्ड और परिणाम अलर्ट।"
      />

      <div className="bg-gradient-to-r from-red-700 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md">
        <div className="flex items-center gap-2 text-xs font-bold text-red-200 uppercase tracking-widest mb-1.5">
          <Briefcase className="w-4 h-4 text-red-400" />
          रोजगार अलर्ट (Sarkari Naukri)
        </div>
        <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">
          सरकारी नौकरियां एवं भर्ती अलर्ट
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {isLoading ? (
            <SectionSkeleton />
          ) : isError ? (
            <ErrorState title="नौकरी अलर्ट लोड नहीं हो सके" onRetry={refetch} />
          ) : jobsList.length === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center text-slate-500 text-xs">
              वर्तमान में कोई भर्ती अलर्ट उपलब्ध नहीं है।
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {jobsList.map((job) => (
                  <JobCard key={job.id || job._id} job={job} />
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
