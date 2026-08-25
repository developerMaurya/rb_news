import React from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { liveBlogApi } from '../../api/liveBlog.api';
import { homeApi } from '../../api/home.api';
import { LiveBlogTimeline } from '../../components/liveBlog/LiveBlogTimeline';
import { ShareButtons } from '../../components/news/ShareButtons';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { ArticleImage } from '../../components/common/ArticleImage';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { formatHindiDate } from '../../utils/dateFormatter';
import { Radio, Clock, User, RefreshCw } from 'lucide-react';

export const LiveBlogDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();

  // 1. Fetch Live Blog Metadata
  const { data: blogData, isLoading, isError, refetch } = useQuery({
    queryKey: ['liveBlogDetail', slug],
    queryFn: () => liveBlogApi.getLiveBlogBySlug(slug!),
    enabled: !!slug,
    staleTime: 1000 * 60 * 2,
  });

  const blog = blogData?.data;
  const isLive = blog?.status === 'LIVE' || blog?.isLive;

  // 2. Fetch Timeline Updates Posts with 15-second Auto-Polling (ONLY when active live!)
  const { data: postsData, isFetching: isRefetchingPosts, refetch: refetchPosts } = useQuery({
    queryKey: ['liveBlogPosts', blog?.id || blog?._id],
    queryFn: () => liveBlogApi.getLiveBlogPosts(blog!.id || blog!._id!),
    enabled: !!(blog?.id || blog?._id),
    refetchInterval: isLive ? 15000 : false, // Poll every 15s when active live
    staleTime: 1000 * 10,
  });

  if (isLoading) return <PageLoader message="लाइव ब्लॉग लोड हो रहा है..." />;
  if (isError || !blog) {
    return (
      <div className="max-w-4xl mx-auto py-12">
        <ErrorState
          title="404 - लाइव ब्लॉग उपलब्ध नहीं है"
          message="अनुरोधित लाइव ब्लॉग नहीं मिला या समाप्त हो चुका है।"
          onRetry={refetch}
        />
      </div>
    );
  }

  const posts = postsData?.data || [];
  const imageUrl =
    typeof blog.featuredImage === 'string'
      ? blog.featuredImage
      : blog.featuredImage?.deliveryUrl || blog.featuredImage?.url || blog.coverImage;

  const authorName = blog.author?.displayName || 'जन संवाद टीम';

  // JSON-LD Structured Data
  const jsonLdData = {
    '@context': 'https://schema.org',
    '@type': 'LiveBlogPosting',
    headline: blog.title,
    description: blog.description || blog.summary || blog.title,
    coverageStartTime: blog.startedAt || blog.createdAt,
    ...(blog.endedAt ? { coverageEndTime: blog.endedAt } : {}),
    author: {
      '@type': 'Person',
      name: authorName,
    },
  };

  return (
    <div className="space-y-8 font-hindi max-w-7xl mx-auto">
      <SEOHead
        title={`${blog.title} - लाइव ब्लॉग`}
        description={blog.description || blog.summary}
        ogImage={imageUrl}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdData) }}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Live Blog Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl p-6 sm:p-8 shadow-xs border border-slate-200 space-y-5">
            {/* Status Indicator */}
            <div className="flex items-center justify-between">
              {isLive ? (
                <span className="inline-flex items-center gap-2 bg-red-600 text-white text-xs font-black px-3.5 py-1.5 rounded-full shadow-md animate-pulse">
                  <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
                  लाइव प्रसारण चालू है (LIVE)
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 bg-slate-800 text-slate-200 text-xs font-black px-3.5 py-1.5 rounded-full shadow-md">
                  <Radio className="w-4 h-4" />
                  लाइव कवरेज समाप्त (ENDED)
                </span>
              )}

              {isLive && (
                <button
                  onClick={() => refetchPosts()}
                  className="text-xs font-bold text-red-600 hover:underline flex items-center gap-1"
                  title="ताज़ा अपडेट प्राप्त करें"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefetchingPosts ? 'animate-spin' : ''}`} />
                  अपडेट करें
                </button>
              )}
            </div>

            {/* Title & Description */}
            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
              {blog.title}
            </h1>

            {blog.description && (
              <p className="text-base font-medium text-slate-600 leading-relaxed border-l-4 border-red-600 pl-3 py-0.5">
                {blog.description}
              </p>
            )}

            {/* Author & Time Meta */}
            <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-y border-slate-100 text-xs text-slate-500 font-medium">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 font-bold text-slate-800">
                  <User className="w-4 h-4 text-red-600" />
                  {authorName}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-slate-400" />
                  {formatHindiDate(blog.startedAt || blog.createdAt, true)}
                </span>
              </div>

              <ShareButtons title={blog.title} />
            </div>

            {/* Cover Image */}
            {imageUrl && <ArticleImage src={imageUrl} alt={blog.title} />}
          </div>

          {/* Timeline Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b-2 border-red-600 pb-2">
              <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
                <Radio className="w-5 h-5 text-red-600" />
                पल-पल के अपडेट (Live Updates Timeline)
              </h2>
              {isLive && (
                <span className="text-xs font-semibold text-slate-500">
                  हर 15 सेकंड में ऑटो अपडेट
                </span>
              )}
            </div>

            <LiveBlogTimeline posts={posts} />
          </section>
        </div>

        {/* Sidebar */}
        <div>
          <SidebarTrending />
        </div>
      </div>
    </div>
  );
};

const SidebarTrending: React.FC = () => {
  const { data: trendingData } = useQuery({
    queryKey: ['trendingSidebar'],
    queryFn: () => homeApi.getHomepageData(),
    staleTime: 1000 * 60 * 10,
  });

  const trendingList = trendingData?.data?.trendingNews || [];
  if (trendingList.length === 0) return null;

  return <TrendingWidget items={trendingList} />;
};
