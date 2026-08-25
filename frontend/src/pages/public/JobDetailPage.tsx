import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { jobsApi } from '../../api/jobs.api';
import { homeApi } from '../../api/home.api';
import { JobCard } from '../../components/news/JobCard';
import { ShareButtons } from '../../components/news/ShareButtons';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { formatHindiDate } from '../../utils/dateFormatter';
import { sanitizeHtml } from '../../utils/sanitizer';
import { Briefcase, Building, MapPin, Calendar, ExternalLink, GraduationCap, DollarSign } from 'lucide-react';

export const JobDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const { data: jobData, isLoading, isError, refetch } = useQuery({
    queryKey: ['jobDetail', slug],
    queryFn: () => jobsApi.getJobBySlug(slug!),
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
  });

  const { data: relatedJobsData } = useQuery({
    queryKey: ['relatedJobsList'],
    queryFn: () => jobsApi.getJobs({ limit: 4 }),
    staleTime: 1000 * 60 * 10,
  });

  const { data: trendingData } = useQuery({
    queryKey: ['trendingSidebar'],
    queryFn: () => homeApi.getHomepageData(),
    staleTime: 1000 * 60 * 10,
  });

  if (isLoading) return <PageLoader message="नौकरी की जानकारी लोड हो रही है..." />;
  if (isError || !jobData?.data) {
    return (
      <div className="max-w-4xl mx-auto py-12 font-hindi">
        <ErrorState title="404 - भर्ती अलर्ट उपलब्ध नहीं है" onRetry={refetch} />
      </div>
    );
  }

  const job = jobData.data;
  const relatedJobs = relatedJobsData?.data || [];
  const trendingList = trendingData?.data?.trendingNews || [];

  // JSON-LD JobPosting Structured Data
  const jsonLdData = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: job.description || job.title,
    hiringOrganization: {
      '@type': 'Organization',
      name: job.organization || 'सरकारी विभाग',
    },
    ...(job.lastDate ? { validThrough: job.lastDate } : {}),
  };

  return (
    <div className="space-y-8 font-hindi max-w-7xl mx-auto">
      <SEOHead
        title={`${job.title} - सरकारी भर्ती विवरण`}
        description={job.description || job.title}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdData) }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6">
            <span className="inline-flex items-center gap-1.5 bg-red-100 text-red-700 text-xs font-black px-3 py-1 rounded-full uppercase">
              <Briefcase className="w-4 h-4 text-red-600" />
              सरकारी नौकरी अलर्ट
            </span>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
              {job.title}
            </h1>

            {/* Quick Meta Stats Table */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-700">
              {job.organization && (
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-red-600 shrink-0" />
                  <span>संस्था: <strong>{job.organization}</strong></span>
                </div>
              )}
              {job.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-red-600 shrink-0" />
                  <span>स्थान: <strong>{job.location}</strong></span>
                </div>
              )}
              {job.qualification && (
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-red-600 shrink-0" />
                  <span>योग्यता: <strong>{job.qualification}</strong></span>
                </div>
              )}
              {job.salary && (
                <div className="flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-red-600 shrink-0" />
                  <span>वेतनमान: <strong>{job.salary}</strong></span>
                </div>
              )}
              {job.vacancyCount && (
                <div className="flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-red-600 shrink-0" />
                  <span>कुल पद: <strong>{job.vacancyCount} पद</strong></span>
                </div>
              )}
              {job.lastDate && (
                <div className="flex items-center gap-2 text-red-700 font-bold">
                  <Calendar className="w-4 h-4 text-red-600 shrink-0" />
                  <span>अंतिम तिथि: <strong>{formatHindiDate(job.lastDate)}</strong></span>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between border-y border-slate-100 py-3 text-xs text-slate-500">
              <span>प्रकाशित तिथि: {formatHindiDate(job.publishedAt || job.createdAt)}</span>
              <ShareButtons title={job.title} />
            </div>

            {/* Body Content */}
            {job.description && (
              <div
                className="prose prose-sm max-w-none text-slate-800 leading-relaxed font-medium space-y-3 pt-2"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(job.description) }}
              />
            )}

            {/* Official Website Application Link Button */}
            {job.applicationUrl && (
              <div className="pt-4 border-t border-slate-100">
                <a
                  href={job.applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-black text-sm px-6 py-3 rounded-xl shadow-md transition w-full sm:w-auto"
                >
                  <ExternalLink className="w-4 h-4" />
                  आधिकारिक वेबसाइट पर ऑनलाइन आवेदन करें
                </a>
              </div>
            )}
          </div>

          {/* Related Jobs */}
          {relatedJobs.length > 0 && (
            <section className="space-y-4 pt-4 border-t border-slate-200">
              <h3 className="text-xl font-black text-slate-900 border-b-2 border-red-600 pb-1">
                अन्य सरकारी नौकरियां
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedJobs.map((j) => (
                  <JobCard key={j.id || j._id} job={j} />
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
