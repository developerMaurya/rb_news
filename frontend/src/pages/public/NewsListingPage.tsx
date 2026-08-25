import React from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { newsApi } from '../../api/news.api';
import { categoryApi } from '../../api/category.api';
import { locationApi } from '../../api/location.api';
import { homeApi } from '../../api/home.api';
import { NewsGrid } from '../../components/news/NewsGrid';
import { NewsFilters } from '../../components/news/NewsFilters';
import { CategoryHeader } from '../../components/news/CategoryHeader';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { Pagination } from '../../components/common/Pagination';
import { SectionSkeleton } from '../../components/common/SectionSkeletons';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { StateNewsSection } from '../../components/news/StateNewsSection';
import { NewsImage } from '../../components/common/NewsImage';
import { getNewsImageUrl } from '../../utils/imageHelper';
import { Newspaper, Clock, ChevronRight } from 'lucide-react';

export const NewsListingPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = parseInt(searchParams.get('page') || '1', 10);
  const category = searchParams.get('category') || '';
  const subCategory = searchParams.get('subCategory') || '';
  const state = searchParams.get('state') || '';
  const sort = searchParams.get('sort') || 'latest';
  const tag = searchParams.get('tag') || '';
  const q = searchParams.get('q') || '';

  const { data: categoriesData } = useQuery({
    queryKey: ['categoriesList'],
    queryFn: () => categoryApi.getCategories({ limit: 50 }),
    staleTime: 1000 * 60 * 15,
  });

  const { data: statesData } = useQuery({
    queryKey: ['statesList'],
    queryFn: () => locationApi.getStates(),
    staleTime: 1000 * 60 * 15,
  });

  const { data: newsData, isLoading, isError, refetch } = useQuery({
    queryKey: ['newsList', { page, category, subCategory, state, sort, tag, q }],
    queryFn: () =>
      newsApi.getNewsList({
        page,
        limit: 12,
        category: category || undefined,
        subCategory: subCategory || undefined,
        state: state || undefined,
        sort: sort === 'oldest' ? 'oldest' : undefined,
        tag: tag || undefined,
        q: q || undefined,
      }),
    staleTime: 1000 * 60 * 2,
  });

  const { data: trendingData } = useQuery({
    queryKey: ['trendingSidebar'],
    queryFn: () => homeApi.getHomepageData(),
    staleTime: 1000 * 60 * 10,
  });

  const handleFilterChange = (newFilters: { category?: string; state?: string; sort?: string }) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', '1');

    if (newFilters.category !== undefined) {
      if (newFilters.category) {
        params.set('category', newFilters.category);
        params.delete('subCategory');
      } else {
        params.delete('category');
        params.delete('subCategory');
      }
    }
    if (newFilters.state !== undefined) {
      if (newFilters.state) params.set('state', newFilters.state);
      else params.delete('state');
    }
    if (newFilters.sort !== undefined) {
      if (newFilters.sort) params.set('sort', newFilters.sort);
      else params.delete('sort');
    }

    setSearchParams(params);
  };

  const handleSubCategorySelect = (subSlug: string | null) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', '1');
    if (subSlug) {
      params.set('subCategory', subSlug);
    } else {
      params.delete('subCategory');
    }
    setSearchParams(params);
  };

  const handleReset = () => {
    setSearchParams({});
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(newPage));
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const newsList = newsData?.data || [];
  const paginationMeta = newsData?.pagination;
  const categories = categoriesData?.data || [];
  const states = statesData?.data || [];
  const trendingList = trendingData?.data?.trendingNews || [];
  const latestHeadlines = trendingData?.data?.latestNews || [];

  const activeCategoryDoc = categories.find(
    (c: any) =>
      c.slug === category ||
      c.id === category ||
      c._id === category ||
      (c.name && c.name.toLowerCase() === category.toLowerCase())
  );

  const subCategoriesList =
    (activeCategoryDoc as any)?.subCategories ||
    (activeCategoryDoc as any)?.subcategories ||
    (activeCategoryDoc as any)?.children ||
    [];

  return (
    <div className="space-y-6 font-hindi">
      <SEOHead
        title={activeCategoryDoc ? `${activeCategoryDoc.hindiName || activeCategoryDoc.name} - Jan Samvad Hindi News` : "समस्त समाचार - Jan Samvad Hindi News"}
        description="जन संवाद पर देश, विदेश, राजनीति, खेल और मनोरंजन की सभी ताजा खबरें पढ़ें।"
      />

      {/* Category Header with Subcategories Bar if Category Selected */}
      {activeCategoryDoc ? (
        <CategoryHeader
          category={activeCategoryDoc}
          subCategories={subCategoriesList}
          selectedSubCategory={subCategory || null}
          onSelectSubCategory={handleSubCategorySelect}
          totalRecords={paginationMeta?.total}
        />
      ) : (
        <div className="flex items-center justify-between border-b-2 border-red-600 pb-2">
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 flex items-center gap-2 font-baloo">
            <Newspaper className="w-7 h-7 text-red-600" />
            {category ? `${category.toUpperCase()} - समाचार` : 'समस्त समाचार (All News)'}
          </h1>
        </div>
      )}

      {/* Filters Bar */}
      <NewsFilters
        categories={categories}
        states={states}
        selectedCategory={category}
        selectedState={state}
        selectedSort={sort}
        onFilterChange={handleFilterChange}
        onReset={handleReset}
      />

      {/* Main Grid & Sidebar Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {isLoading ? (
            <SectionSkeleton />
          ) : isError ? (
            <ErrorState
              title="समाचार सूची लोड नहीं हो सकी"
              message="अनुरोधित समाचार प्राप्त नहीं हो सके। नेटवर्क जांचें।"
              onRetry={refetch}
            />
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

        {/* Sidebar */}
        <div>
          {trendingList.length > 0 && <TrendingWidget items={trendingList} />}
        </div>
      </div>

      {/* State & Regional News Section (Rendered below on category / tab pages) */}
      <StateNewsSection />

      {/* Latest Headlines Section (Rendered below on category / tab pages) */}
      {latestHeadlines.length > 0 && (
        <section className="bg-white p-5 rounded-3xl border border-slate-200 shadow-md space-y-4 font-hindi">
          <div className="flex items-center justify-between border-b-2 border-[#cc0000] pb-2.5">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2 font-baloo">
              <Newspaper className="w-6 h-6 text-[#cc0000]" />
              मुख्य ताज़ा खबरें (Latest Headlines List)
            </h2>
            <Link
              to="/category/national"
              className="flex items-center gap-1 text-[#cc0000] text-xs font-black bg-red-50 hover:bg-red-100 px-4 py-1.5 rounded-full transition border border-red-100"
            >
              <span>और पढ़ें</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100 space-y-2 max-h-[500px] overflow-y-auto pr-1.5 [scrollbar-width:thin] [scrollbar-color:#cc0000_#fff2f2]">
            {latestHeadlines.map((item: any, idx: number) => {
              const imageUrl = getNewsImageUrl(item, idx);
              const categoryName = item.category?.nameHindi || item.category?.name || 'मुख्य खबर';

              return (
                <article key={item.id || item._id || idx} className="pt-3 pb-1 flex gap-4 items-center group">
                  <Link
                    to={`/news/${item.slug}`}
                    className="shrink-0 w-28 h-20 sm:w-36 sm:h-24 rounded-2xl overflow-hidden bg-slate-100 shadow-2xs group-hover:shadow-md transition"
                  >
                    <NewsImage
                      src={imageUrl}
                      alt={item.title}
                      aspectRatio="none"
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-1">
                    <span className="text-[11px] font-black text-[#cc0000] uppercase tracking-tight block">
                      {categoryName}
                    </span>
                    <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 group-hover:text-[#cc0000] transition line-clamp-2 leading-snug font-baloo">
                      <Link to={`/news/${item.slug}`}>{item.title}</Link>
                    </h3>
                    {item.summary && (
                      <p className="text-xs text-slate-500 line-clamp-1 font-medium hidden sm:block">
                        {item.summary}
                      </p>
                    )}
                    <div className="flex items-center gap-2 text-[10px] text-slate-400 font-semibold pt-0.5">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString('hi-IN') : 'हाल ही में'}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
