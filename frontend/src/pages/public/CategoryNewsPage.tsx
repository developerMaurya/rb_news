import React, { useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { feedApi } from '../../api/feed.api';
import { categoryApi } from '../../api/category.api';
import { homeApi } from '../../api/home.api';
import { CategoryHeader, SubCategoryPill } from '../../components/news/CategoryHeader';
import { NewsGrid } from '../../components/news/NewsGrid';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { Pagination } from '../../components/common/Pagination';
import { SectionSkeleton } from '../../components/common/SectionSkeletons';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';

// Fallback Subcategory mappings for major news categories
const SUBCATEGORY_MAPPING: Record<string, SubCategoryPill[]> = {
  'uttar-pradesh': [
    { nameHindi: 'वाराणसी (Varanasi)', slug: 'varanasi', icon: '🕌' },
    { nameHindi: 'लखनऊ (Lucknow)', slug: 'lucknow', icon: '🏛️' },
    { nameHindi: 'प्रयागराज (Prayagraj)', slug: 'prayagraj', icon: '🛕' },
    { nameHindi: 'गोरखपुर (Gorakhpur)', slug: 'gorakhpur', icon: '📍' },
    { nameHindi: 'कानपुर (Kanpur)', slug: 'kanpur', icon: '🏭' },
    { nameHindi: 'गाजीपुर (Ghazipur)', slug: 'ghazipur', icon: '📍' },
  ],
  sports: [
    { nameHindi: 'क्रिकेट (Cricket)', slug: 'cricket', icon: '🏏' },
    { nameHindi: 'फ़ुटबॉल (Football)', slug: 'football', icon: '⚽' },
    { nameHindi: 'बैडमिंटन (Badminton)', slug: 'badminton', icon: '🏸' },
    { nameHindi: 'आईपीएल 2026 (IPL)', slug: 'ipl', icon: '🏆' },
  ],
  business: [
    { nameHindi: 'शेयर बाजार (Stock Market)', slug: 'stock-market', icon: '📈' },
    { nameHindi: 'सोना-चांदी (Gold & Silver)', slug: 'gold-rate', icon: '💰' },
    { nameHindi: 'बजट 2026 (Budget)', slug: 'budget', icon: '📊' },
    { nameHindi: 'क्रिप्टो (Crypto)', slug: 'crypto', icon: '🪙' },
  ],
  entertainment: [
    { nameHindi: 'बॉलीवुड (Bollywood)', slug: 'bollywood', icon: '🌟' },
    { nameHindi: 'ओटीटी समाचार (OTT Release)', slug: 'ott-news', icon: '📺' },
    { nameHindi: 'टेलीविजन (TV Shows)', slug: 'tv-news', icon: '📱' },
    { nameHindi: 'मूवी रिव्यू (Movie Review)', slug: 'movie-reviews', icon: '🎬' },
  ],
  politics: [
    { nameHindi: 'चुनाव (Elections)', slug: 'elections', icon: '🗳️' },
    { nameHindi: 'बीजेपी (BJP)', slug: 'bjp', icon: '🪷' },
    { nameHindi: 'कांग्रेस (Congress)', slug: 'congress', icon: '✋' },
    { nameHindi: 'सपा (SP)', slug: 'sp', icon: '🚴' },
    { nameHindi: 'संसद सत्र (Parliament)', slug: 'parliament', icon: '🏛️' },
  ],
  national: [
    { nameHindi: 'केन्द्र सरकार (Central Govt)', slug: 'central-govt', icon: '🏛️' },
    { nameHindi: 'सुप्रीम कोर्ट (Supreme Court)', slug: 'supreme-court', icon: '⚖️' },
    { nameHindi: 'रक्षा (Defense)', slug: 'defense', icon: '🛡️' },
  ],
};

export const CategoryNewsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();
  const page = parseInt(searchParams.get('page') || '1', 10);
  const urlSubCategory = searchParams.get('subcategory') || searchParams.get('sub');

  const [selectedSubCategory, setSelectedSubCategory] = useState<string | null>(urlSubCategory);

  // Sync selectedSubCategory if URL query param changes
  React.useEffect(() => {
    setSelectedSubCategory(urlSubCategory);
  }, [urlSubCategory]);

  const { data: categoryData } = useQuery({
    queryKey: ['categoryDetail', slug],
    queryFn: () => categoryApi.getCategoryBySlug(slug!),
    enabled: !!slug,
    staleTime: 1000 * 60 * 15,
  });

  const { data: newsFeedData, isLoading, isError, refetch } = useQuery({
    queryKey: ['categoryFeed', slug, selectedSubCategory, page],
    queryFn: () =>
      homeApi.getHomepageData({
        category: slug!,
        subCategory: selectedSubCategory || undefined,
        page,
        limit: 12,
      }),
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

  const handleSubCategorySelect = (subSlug: string | null) => {
    setSelectedSubCategory(subSlug);
    const params = new URLSearchParams(searchParams);
    if (subSlug) {
      params.set('subcategory', subSlug);
    } else {
      params.delete('subcategory');
      params.delete('sub');
    }
    setSearchParams(params);
    window.scrollTo({ top: 120, behavior: 'smooth' });
  };

  const rawCategory = categoryData?.data;
  const category = rawCategory || {
    id: '',
    name: slug || 'श्रेणी',
    hindiName: slug || 'श्रेणी',
    slug: slug || '',
    isActive: true,
  };

  // Get subcategories from API response or rich fallback mapping
  const apiSubCategories: SubCategoryPill[] = (rawCategory?.subCategories || rawCategory?.subcategories || []).map((sc: any) => ({
    nameHindi: sc.nameHindi || sc.name,
    slug: sc.slug,
    icon: sc.icon,
  }));

  const availableSubCategories = apiSubCategories.length > 0
    ? apiSubCategories
    : (slug ? SUBCATEGORY_MAPPING[slug.toLowerCase()] || [] : []);

  const allNews = newsFeedData?.data?.latestNews || (Array.isArray(newsFeedData?.data) ? newsFeedData.data : []);

  // Filter news feed by selected subcategory if active
  const newsList = selectedSubCategory
    ? allNews.filter((item: any) => {
        const itemCatSlug = item.category?.slug?.toLowerCase() || '';
        const itemSubSlug = item.subCategory?.slug?.toLowerCase() || item.subCategorySlug?.toLowerCase() || '';
        const textMatch = (item.title + ' ' + (item.summary || '') + ' ' + (item.content || '')).toLowerCase();
        const targetSub = selectedSubCategory.toLowerCase();

        return (
          itemCatSlug.includes(targetSub) ||
          itemSubSlug.includes(targetSub) ||
          textMatch.includes(targetSub) ||
          (targetSub.includes('cricket') && (textMatch.includes('क्रिकेट') || textMatch.includes('मैच') || textMatch.includes('रन'))) ||
          (targetSub.includes('football') && textMatch.includes('फ़ुटबॉल')) ||
          (targetSub.includes('smartphone') && (textMatch.includes('मोबाइल') || textMatch.includes('स्मार्टफोन') || textMatch.includes('फोन'))) ||
          (targetSub.includes('bollywood') && textMatch.includes('बॉलीवुड')) ||
          (targetSub.includes('stock') && (textMatch.includes('शेयर') || textMatch.includes('बाजार') || textMatch.includes('सेंसेक्स'))) ||
          (targetSub.includes('varanasi') && (textMatch.includes('वाराणसी') || textMatch.includes('काशी') || textMatch.includes('घाट'))) ||
          (targetSub.includes('lucknow') && (textMatch.includes('लखनऊ') || textMatch.includes('सीएम'))) ||
          (targetSub.includes('prayagraj') && textMatch.includes('प्रयागराज'))
        );
      })
    : allNews;

  const paginationMeta = newsFeedData?.data?.pagination || newsFeedData?.pagination;
  const trendingList = trendingData?.data?.trendingNews || [];

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto px-2 sm:px-4 py-4">
      <SEOHead
        title={`${category.hindiName || category.name} समाचार — जन संवाद`}
        description={`${category.hindiName || category.name} की सभी ताजा और प्रमुख खबरें पढ़ें जन संवाद पर।`}
      />

      {/* Category Header with Subcategories Filter Bar */}
      <CategoryHeader
        category={category}
        subCategories={availableSubCategories}
        selectedSubCategory={selectedSubCategory}
        onSelectSubCategory={handleSubCategorySelect}
        totalRecords={newsList.length}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Main Feed Column */}
        <div className="lg:col-span-8">
          {isLoading ? (
            <SectionSkeleton />
          ) : isError ? (
            <ErrorState
              title="श्रेणी समाचार लोड नहीं हो सके"
              message="इस श्रेणी का डेटा प्राप्त करने में त्रुटि हुई।"
              onRetry={refetch}
            />
          ) : newsList.length === 0 ? (
            <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center space-y-3 font-hindi shadow-sm">
              <h3 className="text-lg font-black text-slate-800 font-baloo">
                उप-श्रेणी: {selectedSubCategory} में फिलहाल कोई समाचार उपलब्ध नहीं है
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                कृपया अन्य उप-श्रेणी चुनें या मुख्य श्रेणी के सभी समाचार देखें।
              </p>
              <button
                onClick={() => setSelectedSubCategory(null)}
                className="bg-[#cc0000] text-white text-xs font-black px-5 py-2 rounded-full hover:bg-red-700 transition shadow-xs"
              >
                सभी समाचार देखें (Show All)
              </button>
            </div>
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

        {/* Sidebar Column */}
        <div className="lg:col-span-4 space-y-6">
          {trendingList.length > 0 && <TrendingWidget items={trendingList} />}
        </div>
      </div>
    </div>
  );
};
