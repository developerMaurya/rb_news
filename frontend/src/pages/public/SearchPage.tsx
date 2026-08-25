import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { searchApi } from '../../api/search.api';
import { homeApi } from '../../api/home.api';
import { SearchInput } from '../../components/search/SearchInput';
import { SearchResultCard } from '../../components/search/SearchResultCard';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { Pagination } from '../../components/common/Pagination';
import { SectionSkeleton } from '../../components/common/SectionSkeletons';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { Search as SearchIcon, Newspaper, Play, Images, Briefcase, Landmark } from 'lucide-react';

export const SearchPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const query = searchParams.get('q') || '';
  const contentType = searchParams.get('type') || 'all';
  const page = parseInt(searchParams.get('page') || '1', 10);

  const { data: searchResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['globalSearch', { query, contentType, page }],
    queryFn: () =>
      searchApi.performSearch({
        q: query,
        type: contentType,
        page,
        limit: 15,
      }),
    enabled: true,
    staleTime: 1000 * 60 * 2,
  });

  const { data: trendingData } = useQuery({
    queryKey: ['trendingSidebar'],
    queryFn: () => homeApi.getHomepageData(),
    staleTime: 1000 * 60 * 10,
  });

  const handleTypeChange = (newType: string) => {
    const params = new URLSearchParams(searchParams);
    params.set('type', newType);
    params.set('page', '1');
    setSearchParams(params);
  };

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', String(newPage));
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const searchData = searchResponse?.data;
  const results = searchData?.results;
  const total = searchData?.total || 0;
  const trendingList = trendingData?.data?.trendingNews || [];

  const isGroupedResults = contentType === 'all' && results && typeof results === 'object' && !Array.isArray(results);

  const filterTabs = [
    { key: 'all', label: 'सभी (All)', icon: SearchIcon },
    { key: 'news', label: 'समाचार (News)', icon: Newspaper },
    { key: 'video', label: 'वीडियो (Videos)', icon: Play },
    { key: 'gallery', label: 'गैलरी (Galleries)', icon: Images },
    { key: 'job', label: 'नौकरियां (Jobs)', icon: Briefcase },
    { key: 'scheme', label: 'योजनाएं (Schemes)', icon: Landmark },
  ];

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto">
      <SEOHead
        title={query ? `"${query}" - खोज परिणाम` : 'समाचार खोजें - Jan Samvad'}
        description="जन संवाद खोज सेवा - अपनी पसंद के समाचार, वीडियो और योजनाएं खोजें।"
      />

      {/* Main Search Banner */}
      <div className="bg-gradient-to-r from-red-700 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-md space-y-4">
        <h1 className="text-2xl sm:text-3xl font-black flex items-center gap-2">
          <SearchIcon className="w-7 h-7 text-red-400" />
          समाचार खोजें (News Search)
        </h1>

        <div className="max-w-2xl">
          <SearchInput initialQuery={query} />
        </div>
      </div>

      {/* Content Type Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2 border-b border-slate-200">
        {filterTabs.map((tab) => {
          const Icon = tab.icon;
          const isSelected = contentType === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => handleTypeChange(tab.key)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-black transition shrink-0 border flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-red-600 text-white border-red-600 shadow-2xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-red-400'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Results Header */}
      {query && (
        <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
          <span>
            “<strong className="text-slate-900 font-black">{query}</strong>” के लिए खोज परिणाम
          </span>
          {total > 0 && <span className="font-bold text-red-600">{total} परिणाम पाए गए</span>}
        </div>
      )}

      {/* Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {isLoading ? (
            <SectionSkeleton />
          ) : isError ? (
            <ErrorState title="खोज परिणाम लोड नहीं हो सके" onRetry={refetch} />
          ) : !query ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center space-y-3">
              <SearchIcon className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-black text-slate-800">खोजने के लिए ऊपर कीवर्ड दर्ज करें</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                आप किसी भी समाचार का शीर्षक, स्थान, नेता या योजना का नाम खोज सकते हैं।
              </p>
            </div>
          ) : total === 0 ? (
            <div className="bg-white p-8 rounded-xl border border-slate-200 text-center space-y-3">
              <SearchIcon className="w-10 h-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-black text-slate-800">
                “{query}” के लिए कोई परिणाम नहीं मिला
              </h3>
              <p className="text-xs text-slate-500">
                कृपया कीवर्ड की वर्तनी जांचें या कोई अन्य शब्द खोज कर देखें।
              </p>
            </div>
          ) : isGroupedResults ? (
            /* Grouped Multi-Collection Results */
            <div className="space-y-8">
              {results.news && results.news.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-lg font-black text-slate-900 border-b-2 border-red-600 pb-1 flex items-center gap-2">
                    <Newspaper className="w-5 h-5 text-red-600" />
                    मुख्य समाचार ({results.news.length})
                  </h3>
                  <div className="space-y-3">
                    {results.news.map((item: any) => (
                      <SearchResultCard key={item.id || item._id} item={item} contentType="news" />
                    ))}
                  </div>
                </section>
              )}

              {results.videos && results.videos.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-lg font-black text-slate-900 border-b-2 border-red-600 pb-1 flex items-center gap-2">
                    <Play className="w-5 h-5 text-red-600" />
                    वीडियो ({results.videos.length})
                  </h3>
                  <div className="space-y-3">
                    {results.videos.map((item: any) => (
                      <SearchResultCard key={item.id || item._id} item={item} contentType="video" />
                    ))}
                  </div>
                </section>
              )}

              {results.galleries && results.galleries.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-lg font-black text-slate-900 border-b-2 border-red-600 pb-1 flex items-center gap-2">
                    <Images className="w-5 h-5 text-red-600" />
                    फोटो गैलरी ({results.galleries.length})
                  </h3>
                  <div className="space-y-3">
                    {results.galleries.map((item: any) => (
                      <SearchResultCard key={item.id || item._id} item={item} contentType="gallery" />
                    ))}
                  </div>
                </section>
              )}

              {results.jobs && results.jobs.length > 0 && (
                <section className="space-y-3">
                  <h3 className="text-lg font-black text-slate-900 border-b-2 border-red-600 pb-1 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-red-600" />
                    सरकारी नौकरियां ({results.jobs.length})
                  </h3>
                  <div className="space-y-3">
                    {results.jobs.map((item: any) => (
                      <SearchResultCard key={item.id || item._id} item={item} contentType="job" />
                    ))}
                  </div>
                </section>
              )}
            </div>
          ) : (
            /* Single Content Type Results List */
            <div className="space-y-3">
              {Array.isArray(results) &&
                results.map((item: any) => (
                  <SearchResultCard key={item.id || item._id} item={item} contentType={contentType as any} />
                ))}

              <Pagination
                currentPage={searchData?.page || page}
                totalPages={Math.ceil(total / (searchData?.limit || 15))}
                totalRecords={total}
                onPageChange={handlePageChange}
              />
            </div>
          )}
        </div>

        <div>{trendingList.length > 0 && <TrendingWidget items={trendingList} />}</div>
      </div>
    </div>
  );
};
