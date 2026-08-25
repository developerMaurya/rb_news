import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { galleryApi } from '../../api/gallery.api';
import { homeApi } from '../../api/home.api';
import { GalleryViewer } from '../../components/media/GalleryViewer';
import { GalleryCard } from '../../components/news/GalleryCard';
import { ShareButtons } from '../../components/news/ShareButtons';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { NewsImage } from '../../components/common/NewsImage';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { formatHindiDate } from '../../utils/dateFormatter';
import { Images, Clock, Maximize2 } from 'lucide-react';

export const GalleryDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [viewerOpen, setViewerOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const { data: galleryData, isLoading, isError, refetch } = useQuery({
    queryKey: ['galleryDetail', slug],
    queryFn: () => galleryApi.getGalleryBySlug(slug!),
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
  });

  const { data: relatedGalleriesData } = useQuery({
    queryKey: ['relatedGalleriesList'],
    queryFn: () => galleryApi.getGalleries({ limit: 4 }),
    staleTime: 1000 * 60 * 10,
  });

  const { data: trendingData } = useQuery({
    queryKey: ['trendingSidebar'],
    queryFn: () => homeApi.getHomepageData(),
    staleTime: 1000 * 60 * 10,
  });

  if (isLoading) return <PageLoader message="फोटो गैलरी लोड हो रही है..." />;
  if (isError || !galleryData?.data) {
    return (
      <div className="max-w-4xl mx-auto py-12 font-hindi">
        <ErrorState title="404 - फोटो गैलरी उपलब्ध नहीं है" onRetry={refetch} />
      </div>
    );
  }

  const gallery = galleryData.data;
  const relatedGalleries = relatedGalleriesData?.data || [];
  const trendingList = trendingData?.data?.trendingNews || [];

  const imagesList = gallery.images || [];

  const coverUrl =
    typeof gallery.coverImage === 'string'
      ? gallery.coverImage
      : gallery.coverImage?.deliveryUrl || gallery.coverImage?.url || gallery.coverMedia?.deliveryUrl;

  const handleOpenViewer = (idx: number) => {
    setActiveImageIndex(idx);
    setViewerOpen(true);
  };

  return (
    <div className="space-y-8 font-hindi max-w-7xl mx-auto">
      <SEOHead
        title={`${gallery.title} - फोटो गैलरी`}
        description={gallery.description || gallery.title}
        ogImage={coverUrl}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-5">
            <span className="inline-flex items-center gap-1.5 bg-red-100 text-red-700 text-xs font-black px-3 py-1 rounded-full uppercase">
              <Images className="w-4 h-4 text-red-600" />
              {imagesList.length} तस्वीरों का एल्बम
            </span>

            <h1 className="text-2xl sm:text-4xl font-black text-slate-900 leading-tight">
              {gallery.title}
            </h1>

            {gallery.description && (
              <p className="text-base font-medium text-slate-600 leading-relaxed border-l-4 border-red-600 pl-3">
                {gallery.description}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 py-3 border-y border-slate-100 text-xs text-slate-500 font-medium">
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4 text-slate-400" />
                {formatHindiDate(gallery.publishedAt, true)}
              </span>

              <ShareButtons title={gallery.title} />
            </div>

            {/* Photo Grid Viewer Trigger */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {imagesList.map((imgItem, idx) => {
                const imgUrl =
                  typeof imgItem.media === 'string'
                    ? imgItem.media
                    : imgItem.media?.deliveryUrl || imgItem.media?.url || imgItem.media?.thumbnailUrl;

                return (
                  <div
                    key={idx}
                    onClick={() => handleOpenViewer(idx)}
                    className="group relative overflow-hidden rounded-xl bg-slate-100 aspect-4/3 cursor-pointer shadow-2xs border border-slate-200"
                  >
                    <NewsImage
                      src={imgUrl}
                      alt={imgItem.caption || gallery.title}
                      aspectRatio="none"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition duration-200 flex flex-col justify-end p-3 text-white">
                      <span className="text-xs font-bold flex items-center gap-1">
                        <Maximize2 className="w-3.5 h-3.5" /> बड़ी फोटो देखें
                      </span>
                      {imgItem.caption && (
                        <p className="text-[11px] font-medium line-clamp-1 italic text-slate-200 mt-0.5">
                          {imgItem.caption}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Related Galleries */}
          {relatedGalleries.length > 0 && (
            <section className="space-y-4 pt-4 border-t border-slate-200">
              <h3 className="text-xl font-black text-slate-900 border-b-2 border-red-600 pb-1">
                संबंधित फोटो एल्बम (Related Galleries)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {relatedGalleries.map((g) => (
                  <GalleryCard key={g.id || g._id} gallery={g} />
                ))}
              </div>
            </section>
          )}
        </div>

        <div>{trendingList.length > 0 && <TrendingWidget items={trendingList} />}</div>
      </div>

      {/* Lightbox Viewer */}
      <GalleryViewer
        isOpen={viewerOpen}
        images={imagesList}
        currentIndex={activeImageIndex}
        onClose={() => setViewerOpen(false)}
        onSelectIndex={(idx) => setActiveImageIndex(idx)}
      />
    </div>
  );
};
