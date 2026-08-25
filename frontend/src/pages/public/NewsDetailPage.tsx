import React, { useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { newsApi } from '../../api/news.api';
import { feedApi } from '../../api/feed.api';
import { homeApi } from '../../api/home.api';
import { LocationBreadcrumb } from '../../components/news/LocationBreadcrumb';
import { ShareButtons } from '../../components/news/ShareButtons';
import { ArticleImage } from '../../components/common/ArticleImage';
import { NewsGrid } from '../../components/news/NewsGrid';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { StateNewsSection } from '../../components/news/StateNewsSection';
import { CommentSection } from '../../components/news/CommentSection';
import { formatHindiDate } from '../../utils/dateFormatter';
import { sanitizeHtml } from '../../utils/sanitizer';
import { Clock, Eye, User, MapPin, Tag as TagIcon, Sparkles, Video, Navigation } from 'lucide-react';

export const NewsDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const viewCountIncrementedRef = useRef<string | null>(null);

  // 1. Fetch News Article Detail
  const { data: newsData, isLoading, isError, refetch } = useQuery({
    queryKey: ['newsDetail', slug],
    queryFn: () => newsApi.getNewsBySlug(slug!),
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
  });

  const news = newsData?.data;

  // 2. View Count Increment (Once per unique article visit)
  useEffect(() => {
    if (news?.id && viewCountIncrementedRef.current !== news.id) {
      viewCountIncrementedRef.current = news.id;
      newsApi.incrementViews(news.id).catch(() => {});
    }
  }, [news?.id]);

  // 3. Fetch Related News
  const { data: relatedData } = useQuery({
    queryKey: ['relatedNews', news?.id],
    queryFn: () => feedApi.getRelatedNews(news!.id, 4),
    enabled: !!news?.id,
    staleTime: 1000 * 60 * 10,
  });

  // 4. Fetch Sidebar Trending News
  const { data: trendingData } = useQuery({
    queryKey: ['trendingSidebar'],
    queryFn: () => homeApi.getHomepageData(),
    staleTime: 1000 * 60 * 10,
  });

  if (isLoading) return <PageLoader message="समाचार लेख लोड हो रहा है..." />;
  if (isError || !news) {
    return (
      <div className="max-w-4xl mx-auto py-12">
        <ErrorState
          title="404 - समाचार उपलब्ध नहीं है"
          message="अनुरोधित लेख हटा दिया गया है या इसका यूआरएल परिवर्तित हो गया है।"
          onRetry={refetch}
        />
      </div>
    );
  }

  const imageUrl =
    news.imageUrl ||
    news.image ||
    (typeof news.featuredImage === 'string'
      ? news.featuredImage
      : news.featuredImage?.deliveryUrl || news.featuredImage?.url);

  const categoryObj = news.category;
  const authorObj = news.author;
  const locationObj = news.location;
  const relatedList = relatedData?.data || [];
  const trendingList = trendingData?.data?.trendingNews || [];

  // Extract YouTube Embed Video ID if present
  const getYouTubeEmbedUrl = (urlStr?: string) => {
    if (!urlStr) return null;
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
    const match = urlStr.match(regExp);
    return match && match[2].length === 11 ? `https://www.youtube.com/embed/${match[2]}` : null;
  };

  const youtubeEmbedUrl = getYouTubeEmbedUrl(news.youtubeVideoUrl);

  return (
    <div className="space-y-8 font-hindi max-w-7xl mx-auto">
      <SEOHead
        title={news.seo?.title || news.title}
        description={news.seo?.description || news.summary || news.shortDescription}
        ogImage={news.seo?.ogImage || imageUrl}
        canonicalUrl={news.seo?.canonicalUrl}
      />

      {/* Breadcrumbs */}
      <LocationBreadcrumb
        category={categoryObj ? { name: categoryObj.name, slug: categoryObj.slug, hindiName: categoryObj.nameHindi } : undefined}
        state={locationObj?.state}
        district={locationObj?.district}
        tehsil={locationObj?.tehsil}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Article Content */}
        <article className="lg:col-span-2 bg-white rounded-3xl p-6 sm:p-10 shadow-card border border-slate-200 space-y-6">
          {/* Category Pill & Breaking Badge */}
          <div className="flex flex-wrap items-center gap-3">
            {news.isBreaking && (
              <span className="bg-[#cc0000] text-white text-[11px] font-black px-3 py-1 rounded-full uppercase tracking-widest animate-pulse flex items-center gap-1 shadow-sm">
                <Sparkles className="w-3.5 h-3.5" /> ब्रेकिंग
              </span>
            )}
            {categoryObj && (
              <Link
                to={`/category/${categoryObj.slug}`}
                className="bg-[#800000] text-white hover:bg-[#cc0000] text-xs font-black px-3.5 py-1 rounded-full uppercase tracking-wider transition shadow-2xs"
              >
                {categoryObj.nameHindi || categoryObj.name}
              </Link>
            )}
            {news.place && (
              <span className="bg-slate-100 text-slate-800 text-xs font-black px-3 py-1 rounded-full border border-slate-200 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-red-600" />
                {news.place}
              </span>
            )}
          </div>

          {/* Headline */}
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-slate-950 leading-tight font-baloo tracking-tight">
            {news.title}
          </h1>

          {/* Address / Location Tag Bar */}
          {news.address && (
            <div className="flex items-center gap-2 text-xs font-extrabold text-slate-600 bg-red-50/60 border border-red-100 p-2.5 rounded-2xl">
              <Navigation className="w-4 h-4 text-[#cc0000] shrink-0" />
              <span>रिपोर्टिंग स्थान / पता: {news.address}</span>
            </div>
          )}

          {/* Subtitle / Excerpt */}
          {(news.shortDescription || news.excerpt) && (
            <p className="text-lg sm:text-xl font-bold text-slate-800 border-l-4 border-[#cc0000] pl-4 py-2 leading-relaxed bg-slate-50 rounded-r-2xl font-baloo">
              {news.shortDescription || news.excerpt}
            </p>
          )}

          {/* Metadata & Author Bar */}
          <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-y border-slate-100 text-xs text-slate-500 font-medium">
            <div className="flex flex-wrap items-center gap-4">
              <span className="flex items-center gap-1.5 font-bold text-slate-900 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                <User className="w-4 h-4 text-[#cc0000]" />
                रिपोर्टर: {authorObj?.displayName || authorObj?.firstName || 'जन संवाद प्रतिनिधि'}
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <Clock className="w-4 h-4 text-slate-400" />
                {formatHindiDate(news.publishedAt, true)}
              </span>
              {news.views !== undefined && (
                <span className="flex items-center gap-1.5 text-slate-400 font-semibold">
                  <Eye className="w-4 h-4 text-slate-400" />
                  {news.views} पाठकों ने देखा
                </span>
              )}
            </div>

            {/* Social Sharing */}
            <ShareButtons title={news.title} />
          </div>

          {/* Main Hero Article Image */}
          {imageUrl && (
            <ArticleImage
              src={imageUrl}
              alt={news.title}
              caption={news.title}
              credit={`फोटो: जन संवाद प्रतिनिधि (${news.place || 'वाराणसी'})`}
            />
          )}

          {/* Optional Embedded YouTube Player */}
          {youtubeEmbedUrl && (
            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-1.5 text-xs font-black text-red-600">
                <Video className="w-4 h-4" />
                <span>विशेष वीडियो रिपोर्ट (Special Video Report):</span>
              </div>
              <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-md bg-slate-900">
                <iframe
                  src={youtubeEmbedUrl}
                  title={news.title}
                  className="w-full h-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {/* Body Content */}
          <div
            className="prose prose-lg max-w-none text-slate-900 leading-relaxed font-hindi space-y-5 pt-4 border-t border-slate-100 text-base sm:text-lg font-medium"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(news.content) }}
          />

          {/* Article Tags */}
          {news.tags && news.tags.length > 0 && (
            <div className="pt-6 border-t border-slate-100 flex flex-wrap items-center gap-2">
              <span className="text-xs font-black text-slate-500 flex items-center gap-1 mr-1">
                <TagIcon className="w-4 h-4 text-[#cc0000]" />
                टैग:
              </span>
              {news.tags.map((tag: any) => (
                <Link
                  key={tag.id || tag.slug}
                  to={`/news?tag=${encodeURIComponent(tag.slug)}`}
                  className="text-xs font-bold bg-slate-100 hover:bg-[#cc0000] hover:text-white text-slate-700 px-3.5 py-1.5 rounded-full transition border border-slate-200 shadow-2xs"
                >
                  #{tag.name}
                </Link>
              ))}
            </div>
          )}

          {/* Bottom Share Buttons */}
          <div className="pt-6 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <span className="text-xs font-extrabold text-slate-700">इस समाचार को दोस्तों के साथ साझा करें:</span>
            <ShareButtons title={news.title} />
          </div>

          {/* Related News Grid */}
          {relatedList.length > 0 && (
            <section className="pt-10 border-t-2 border-slate-100 space-y-6">
              <h3 className="text-2xl font-black text-slate-950 flex items-center gap-3 font-baloo">
                <span className="w-3 h-6 bg-[#cc0000] rounded-full inline-block" />
                संबंधित समाचार (Related News)
              </h3>
              <NewsGrid newsList={relatedList} columns={2} />
            </section>
          )}

          {/* Public Comments Section */}
          <CommentSection newsId={news.id || news._id} />
        </article>

        {/* Sidebar */}
        <div className="space-y-6">
          {trendingList.length > 0 && <TrendingWidget items={trendingList} />}
        </div>
      </div>

      {/* State & Regional News Section (Rendered below single article detail pages) */}
      <StateNewsSection />
    </div>
  );
};
