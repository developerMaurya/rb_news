import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { schemesApi } from '../../api/schemes.api';
import { homeApi } from '../../api/home.api';
import { SchemeCard } from '../../components/news/SchemeCard';
import { ShareButtons } from '../../components/news/ShareButtons';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { formatHindiDate } from '../../utils/dateFormatter';
import { sanitizeHtml } from '../../utils/sanitizer';
import { Landmark, Building, CheckCircle2, FileText, ExternalLink } from 'lucide-react';

export const SchemeDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  const { data: schemeData, isLoading, isError, refetch } = useQuery({
    queryKey: ['schemeDetail', slug],
    queryFn: () => schemesApi.getSchemeBySlug(slug!),
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
  });

  const { data: relatedSchemesData } = useQuery({
    queryKey: ['relatedSchemesList'],
    queryFn: () => schemesApi.getSchemes({ limit: 4 }),
    staleTime: 1000 * 60 * 10,
  });

  const { data: trendingData } = useQuery({
    queryKey: ['trendingSidebar'],
    queryFn: () => homeApi.getHomepageData(),
    staleTime: 1000 * 60 * 10,
  });

  if (isLoading) return <PageLoader message="योजना की जानकारी लोड हो रही है..." />;
  if (isError || !schemeData?.data) {
    return (
      <div className="max-w-4xl mx-auto py-12 font-hindi">
        <ErrorState title="404 - योजना की जानकारी उपलब्ध नहीं है" onRetry={refetch} />
      </div>
    );
  }

  const scheme = schemeData.data;
  const relatedSchemes = relatedSchemesData?.data || [];
  const trendingList = trendingData?.data?.trendingNews || [];

  return (
    <div className="space-y-8 font-hindi max-w-7xl mx-auto">
      <SEOHead
        title={`${scheme.title} - योजना विवरण एवं आवेदन प्रक्रिया`}
        description={scheme.description || scheme.title}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-amber-200 shadow-xs space-y-6">
            <span className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-800 text-xs font-black px-3 py-1 rounded-full uppercase">
              <Landmark className="w-4 h-4 text-amber-600" />
              सरकारी योजना गाइड
            </span>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
              {scheme.title}
            </h1>

            {scheme.department && (
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900 bg-amber-50 px-3 py-2 rounded-lg border border-amber-100">
                <Building className="w-4 h-4 text-amber-600" />
                <span>विभाग: {scheme.department}</span>
              </div>
            )}

            <div className="flex items-center justify-between border-y border-slate-100 py-3 text-xs text-slate-500">
              <span>अपडेटेड: {formatHindiDate(scheme.updatedAt || scheme.createdAt)}</span>
              <ShareButtons title={scheme.title} />
            </div>

            {/* Scheme Description */}
            {scheme.description && (
              <div
                className="prose prose-sm max-w-none text-slate-800 leading-relaxed font-medium space-y-3 pt-2"
                dangerouslySetInnerHTML={{ __html: sanitizeHtml(scheme.description) }}
              />
            )}

            {/* Eligibility Section */}
            {scheme.eligibility && (
              <div className="bg-slate-50 p-5 rounded-xl border border-slate-200 space-y-2">
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  पात्रता एवं मापदंड (Eligibility Criteria)
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                  {scheme.eligibility}
                </p>
              </div>
            )}

            {/* Benefits Section */}
            {scheme.benefits && (
              <div className="bg-amber-50/50 p-5 rounded-xl border border-amber-200 space-y-2">
                <h3 className="text-base font-black text-amber-900 flex items-center gap-2">
                  <Landmark className="w-5 h-5 text-amber-600" />
                  योजना के मुख्य लाभ (Key Benefits)
                </h3>
                <p className="text-xs sm:text-sm text-amber-950 font-medium leading-relaxed">
                  {scheme.benefits}
                </p>
              </div>
            )}

            {/* Documents Required */}
            {scheme.documentsRequired && (
              <div className="bg-blue-50/50 p-5 rounded-xl border border-blue-200 space-y-2">
                <h3 className="text-base font-black text-blue-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  आवश्यक दस्तावेज (Required Documents)
                </h3>
                <p className="text-xs sm:text-sm text-blue-950 font-medium leading-relaxed">
                  {scheme.documentsRequired}
                </p>
              </div>
            )}

            {/* Application URL */}
            {scheme.applicationUrl && (
              <div className="pt-4 border-t border-slate-100">
                <a
                  href={scheme.applicationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-black text-sm px-6 py-3 rounded-xl shadow-md transition w-full sm:w-auto"
                >
                  <ExternalLink className="w-4 h-4" />
                  आधिकारिक वेबसाइट पर योजना के लिए आवेदन करें
                </a>
              </div>
            )}
          </div>

          {/* Related Schemes */}
          {relatedSchemes.length > 0 && (
            <section className="space-y-4 pt-4 border-t border-slate-200">
              <h3 className="text-xl font-black text-slate-900 border-b-2 border-amber-600 pb-1">
                अन्य सरकारी योजनाएं
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedSchemes.map((s) => (
                  <SchemeCard key={s.id || s._id} scheme={s} />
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
