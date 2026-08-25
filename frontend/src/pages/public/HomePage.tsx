import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { homeApi } from '../../api/home.api';
import { BreakingNewsBar } from '../../components/news/BreakingNewsBar';
import { TrendingHashtagBar } from '../../components/news/TrendingHashtagBar';
import { JanSamvadHero } from '../../components/news/JanSamvadHero';
import { TrendingWidget } from '../../components/news/TrendingWidget';
import { CategoryNewsSection } from '../../components/news/CategoryNewsSection';
import { StateNewsSection } from '../../components/news/StateNewsSection';
import { VideoSection } from '../../components/news/VideoSection';
import { JobsWidget } from '../../components/news/JobsWidget';
import { SchemesWidget } from '../../components/news/SchemesWidget';
import { WeatherWidget } from '../../components/news/WeatherWidget';
import { HoroscopeWidget } from '../../components/news/HoroscopeWidget';
import { CalendarWidget } from '../../components/news/CalendarWidget';
import { LiveCricketWidget } from '../../components/news/LiveCricketWidget';
import { CurrencyRatesWidget } from '../../components/news/CurrencyRatesWidget';
import { BankHolidaysWidget } from '../../components/news/BankHolidaysWidget';
import { AirQualityControllerWidget } from '../../components/news/AirQualityControllerWidget';
import { MovieSection } from '../../components/news/MovieSection';
import { GallerySection } from '../../components/news/GallerySection';
import { EPaperSection } from '../../components/news/EPaperSection';
import { HeroSkeleton, SectionSkeleton } from '../../components/common/SectionSkeletons';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { NewsImage } from '../../components/common/NewsImage';
import { getNewsImageUrl } from '../../utils/imageHelper';
import { Newspaper, ChevronRight, Clock, LayoutGrid, Calendar, Filter, Sparkles, MapPin, RotateCcw } from 'lucide-react';

export const HomePage: React.FC = () => {
  // Daily & Location News Filter State
  const [selectedDateFilter, setSelectedDateFilter] = useState<'all' | 'today' | 'yesterday' | 'custom'>('all');
  const [customDate, setCustomDate] = useState<string>('');
  const [selectedDistrictFilter, setSelectedDistrictFilter] = useState<string>('');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('');

  const filterPayload = useMemo(() => {
    const payload: any = {};
    if (selectedDateFilter === 'today') payload.date = 'today';
    else if (selectedDateFilter === 'yesterday') payload.date = 'yesterday';
    else if (selectedDateFilter === 'custom' && customDate) payload.date = customDate;

    if (selectedDistrictFilter) payload.district = selectedDistrictFilter;
    if (selectedCategoryFilter) payload.category = selectedCategoryFilter;
    return payload;
  }, [selectedDateFilter, customDate, selectedDistrictFilter, selectedCategoryFilter]);

  const { data: homeData, isLoading, isError, refetch } = useQuery({
    queryKey: ['aggregatedHomeData', filterPayload],
    queryFn: () => homeApi.getHomepageData(filterPayload),
    staleTime: 1000 * 15, // 15 seconds for instant backend sync
  });

  if (isLoading) {
    return (
      <div className="space-y-8 max-w-7xl mx-auto px-4 py-6 font-hindi">
        <SEOHead title="जन संवाद — सटीक • निष्पक्ष • तेज" />
        <HeroSkeleton />
        <SectionSkeleton />
        <SectionSkeleton />
      </div>
    );
  }

  if (isError || !homeData?.data) {
    return (
      <div className="max-w-4xl mx-auto py-12 font-hindi">
        <ErrorState
          title="मुख्य पृष्ठ लोड करने में असमर्थ"
          message="सर्वर डेटा प्राप्त नहीं हो सका। नेटवर्क जांचें और पुनः प्रयास करें।"
          onRetry={refetch}
        />
      </div>
    );
  }

  const {
    breakingNews = [],
    heroNews = [],
    latestNews = [],
    trendingNews = [],
    videos = [],
    galleries = [],
    jobs = [],
    schemes = [],
    weather = null,
    horoscope = [],
    categorySections = [],
    stateSections = [],
  } = homeData.data;

  const heroList = heroNews.length > 0 ? heroNews : latestNews;
  const displayCategorySections = categorySections;

  return (
    <div className="space-y-6 font-hindi">
      <SEOHead
        title="जन संवाद — सटीक • निष्पक्ष • तेज"
        description="जन संवाद — सटीक, निष्पक्ष और तेज़ हिंदी समाचार।"
      />

      {/* 1. Red Breaking News Marquee Bar */}
      <BreakingNewsBar items={breakingNews} />

      {/* 2. Trending Hashtag Slider Strip */}
      <TrendingHashtagBar />

      {/* 📅 Dynamic Daily News & Location Filter Bar */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 p-4 rounded-3xl text-white shadow-lg flex flex-wrap items-center justify-between gap-4 border border-slate-800 font-hindi">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-red-600 rounded-2xl flex items-center justify-center shrink-0 shadow-md">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-black font-baloo text-white flex items-center gap-1.5">
              <span>📅 रोज़ की ताज़ा ख़बरें (Daily News Engine)</span>
              {selectedDateFilter === 'today' && (
                <span className="bg-red-600 text-white text-[10px] font-black px-2 py-0.5 rounded-full uppercase">
                  आज की ख़ास
                </span>
              )}
            </h4>
            <p className="text-[11px] text-slate-300 font-medium">
              रोज़ का रोज़ अपडेटेड लाइव बुलेटिन व फ़िल्टर
            </p>
          </div>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          {/* Date Selector Buttons */}
          <div className="bg-slate-800/80 p-1 rounded-2xl border border-slate-700/60 flex items-center gap-1">
            <button
              onClick={() => setSelectedDateFilter('all')}
              className={`px-3 py-1.5 rounded-xl transition text-xs font-black ${
                selectedDateFilter === 'all'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              सभी (All)
            </button>
            <button
              onClick={() => setSelectedDateFilter('today')}
              className={`px-3 py-1.5 rounded-xl transition text-xs font-black flex items-center gap-1 ${
                selectedDateFilter === 'today'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>आज की (Today)</span>
            </button>
            <button
              onClick={() => setSelectedDateFilter('yesterday')}
              className={`px-3 py-1.5 rounded-xl transition text-xs font-black ${
                selectedDateFilter === 'yesterday'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              कल की (Yesterday)
            </button>
          </div>

          {/* 📅 Date Picker Input */}
          <div className="flex items-center gap-1.5 bg-slate-800/80 px-3 py-1.5 rounded-2xl border border-slate-700/60 text-xs font-bold">
            <Calendar className="w-3.5 h-3.5 text-amber-400" />
            <input
              type="date"
              value={customDate}
              onChange={(e) => {
                setCustomDate(e.target.value);
                if (e.target.value) {
                  setSelectedDateFilter('custom');
                } else {
                  setSelectedDateFilter('all');
                }
              }}
              className="bg-transparent text-white focus:outline-none cursor-pointer text-xs font-bold"
              title="विशिष्ट तिथि चुनें (Choose Exact Date)"
            />
          </div>

          {/* District Dropdown */}
          <div className="flex items-center gap-1 bg-slate-800/80 px-3 py-1.5 rounded-2xl border border-slate-700/60 text-xs font-bold text-amber-400">
            <MapPin className="w-3.5 h-3.5 text-red-500" />
            <select
              value={selectedDistrictFilter}
              onChange={(e) => setSelectedDistrictFilter(e.target.value)}
              className="bg-transparent text-amber-300 focus:outline-none cursor-pointer text-xs font-black"
            >
              <option value="" className="bg-slate-900 text-white">-- ज़िला फ़िल्टर (All Districts) --</option>
              <option value="वाराणसी" className="bg-slate-900 text-white">📍 वाराणसी (Varanasi)</option>
              <option value="गाजीपुर" className="bg-slate-900 text-white">📍 गाजीपुर (Ghazipur)</option>
              <option value="गोरखपुर" className="bg-slate-900 text-white">📍 गोरखपुर (Gorakhpur)</option>
              <option value="लखनऊ" className="bg-slate-900 text-white">📍 लखनऊ (Lucknow)</option>
              <option value="प्रयागराज" className="bg-slate-900 text-white">📍 प्रयागराज (Prayagraj)</option>
              <option value="जौनपुर" className="bg-slate-900 text-white">📍 जौनपुर (Jaunpur)</option>
              <option value="आजमगढ़" className="bg-slate-900 text-white">📍 आजमगढ़ (Azamgarh)</option>
            </select>
          </div>

          {/* Reset Filter Button */}
          {(selectedDateFilter !== 'all' || selectedDistrictFilter || selectedCategoryFilter) && (
            <button
              onClick={() => {
                setSelectedDateFilter('all');
                setSelectedDistrictFilter('');
                setSelectedCategoryFilter('');
              }}
              className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-2xl transition border border-slate-700"
              title="फ़िल्टर रिसेट करें"
            >
              <RotateCcw className="w-3.5 h-3.5 text-red-400" />
            </button>
          )}
        </div>
      </div>

      {/* 3. Top Main Grid: Hero Banner on Left (8 cols) + "! ताज़ा और ख़ास" on Right (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8/12): Main Hero Banner */}
        <div className="lg:col-span-8">
          {heroList.length > 0 && <JanSamvadHero heroItems={heroList} />}
        </div>

        {/* Right Column (4/12): "! ताज़ा और ख़ास" Sidebar Widget with Smooth Continuous Vertical Auto-Scroll */}
        <div className="lg:col-span-4">
          <TrendingWidget items={trendingNews.length >= 3 ? trendingNews : latestNews} />
        </div>
      </div>

      {/* 4. Lower Content Grid: Main Feed (8 cols) + Horoscope, Cricket, Markets & Widgets (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (8/12): 2-Column Category Grid -> State News -> Movies -> Latest Headlines -> Videos */}
        <div className="lg:col-span-8 space-y-8">
          {/* 4.1. Dynamic Category Sections (Category Sections Parent Block) */}
          <section className="space-y-4 font-hindi">
            <div className="flex items-center justify-between border-b-2 border-[#cc0000] pb-2">
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2 font-baloo">
                <LayoutGrid className="w-6 h-6 text-[#cc0000]" />
                कैटेगरी अनुसार समाचार (Category Sections)
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {displayCategorySections.map((sec: any) => (
                <CategoryNewsSection
                  key={sec.category?.slug || sec.category?.name || sec.category?._id}
                  category={sec.category}
                  items={sec.news || sec.items || []}
                />
              ))}
            </div>
          </section>

          {/* 4.2. Regional / State News Section with City AQI */}
          <StateNewsSection latestNews={latestNews} stateSections={stateSections} />

          {/* 4.3. Photo Gallery Section */}
          {galleries.length > 0 && <GallerySection galleries={galleries} />}

          {/* 4.4. Movies & Entertainment Reviews Section (मनोरंजन एवं मूवी रिव्यू) */}
          <MovieSection />

          {/* 4.5. Video Bulletin Section */}
          {videos.length > 0 && <VideoSection videos={videos} />}
        </div>

        {/* Right Column (4/12): Horoscope + Weather + Calendar + Bank Holidays + Jobs + Currency Rates + Air Controller + Schemes + Cricket */}
        <div className="lg:col-span-4 space-y-6">
          {/* Daily Horoscope Widget */}
          {horoscope.length > 0 && <HoroscopeWidget items={horoscope} />}

          {/* Weather Widget with 7-Day Forecast */}
          {weather && <WeatherWidget weather={weather} />}

          {/* Google-Style Indian Calendar & Holidays Widget */}
          <CalendarWidget />

          {/* RBI Bank Holidays List & Closing Status */}
          <BankHolidaysWidget />

          {/* Government Jobs Widget (SarkariNaukri Alert - www.sarkarinaukri.com) */}
          <JobsWidget jobs={jobs} />

          {/* Currency Rates & Commodity Prices Widget - Placed directly BELOW SarkariNaukri Alert section */}
          <CurrencyRatesWidget />

          {/* Air Quality & Pollution Controller Widget (Air Quality & AQI Pollution Monitor) */}
          <AirQualityControllerWidget />

          {/* Welfare Schemes Widget (Sarkari Yojana) */}
          {schemes.length > 0 && <SchemesWidget schemes={schemes} />}

          {/* Live Cricket Scorecard Widget */}
          <LiveCricketWidget />
        </div>
      </div>

      {/* 5. FULL WIDTH COVER SECTION: मुख्य ताज़ा खबरें (Latest Headlines List - Full Width Cover Size) */}
      {latestNews.length > 0 && (
        <section className="bg-white p-5 sm:p-6 rounded-3xl border border-slate-200 shadow-md space-y-4 font-hindi w-full">
          <div className="flex items-center justify-between border-b-2 border-[#cc0000] pb-3">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2 font-baloo">
              <Newspaper className="w-6 h-6 text-[#cc0000]" />
              ताज़ा ख़बरें (Latest News)
            </h2>
            <Link
              to="/latest"
              className="text-xs font-black text-[#cc0000] hover:underline flex items-center gap-1"
            >
              <span>सभी देखें</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {latestNews.slice(0, 8).map((news: any) => (
              <Link
                key={news._id || news.id || news.slug}
                to={`/news/${news.slug}`}
                className="group flex flex-col justify-between bg-slate-50 p-3 rounded-2xl border border-slate-200 hover:border-red-400 hover:shadow-md transition"
              >
                <div className="space-y-2">
                  <div className="aspect-video rounded-xl overflow-hidden bg-slate-200 relative">
                    <NewsImage
                      src={getNewsImageUrl(news)}
                      alt={news.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                    <span className="absolute bottom-2 left-2 bg-slate-950/80 text-white text-[10px] font-black px-2 py-0.5 rounded">
                      {news.category?.nameHindi || news.category?.name || 'मुख्य समाचार'}
                    </span>
                  </div>
                  <h3 className="text-sm font-black text-slate-900 font-baloo line-clamp-2 group-hover:text-[#cc0000] transition leading-snug">
                    {news.title}
                  </h3>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-500 font-bold mt-2 pt-2 border-t border-slate-200/60">
                  <Clock className="w-3 h-3 text-red-500" />
                  <span>
                    {news.publishedAt
                      ? new Date(news.publishedAt).toLocaleDateString('hi-IN', { day: 'numeric', month: 'short' })
                      : 'आज की खबर'}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
