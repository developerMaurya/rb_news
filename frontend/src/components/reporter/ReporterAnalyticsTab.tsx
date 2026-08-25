import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '../../api/category.api';
import { getCategoryDisplayName } from '../../utils/categoryHelper';
import { TrendingUp, Eye, FileCheck, Award, PieChart, Flame, Search } from 'lucide-react';
import { NewsItem } from '../../types';
import { getNewsImageUrl } from '../../utils/imageHelper';

interface AnalyticsTabProps {
  newsList: NewsItem[];
}

export const ReporterAnalyticsTab: React.FC<AnalyticsTabProps> = ({ newsList }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'views' | 'desc' | 'asc'>('views');

  // Fetch DB Categories for name resolution
  const { data: categoryData } = useQuery({
    queryKey: ['dbCategories'],
    queryFn: () => categoryApi.getCategories(),
  });
  const categoriesList = categoryData?.data || [];

  const publishedNews = newsList.filter((item) => item.status === 'PUBLISHED' || item.status === 'APPROVED');
  const totalViews = publishedNews.reduce((acc, item) => acc + (item.viewsCount || 0), 0);
  const avgViews = publishedNews.length > 0 ? Math.round(totalViews / publishedNews.length) : 0;

  // Filtered and sorted news list
  const filteredTopNews = useMemo(() => {
    return publishedNews
      .filter((item) => {
        if (!searchTerm) return true;
        const matchTitle = item.title?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchPlace = item.place?.toLowerCase().includes(searchTerm.toLowerCase());
        return matchTitle || matchPlace;
      })
      .sort((a, b) => {
        if (sortOrder === 'views') {
          return (b.viewsCount || 0) - (a.viewsCount || 0);
        } else if (sortOrder === 'asc') {
          return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
        } else {
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        }
      });
  }, [publishedNews, searchTerm, sortOrder]);

  const topStory = [...publishedNews].sort((a, b) => (b.viewsCount || 0) - (a.viewsCount || 0))[0];

  // Category distribution calculation
  const categoryCounts: Record<string, number> = {};
  publishedNews.forEach((item) => {
    const catName = getCategoryDisplayName(item.category, categoriesList);
    categoryCounts[catName] = (categoryCounts[catName] || 0) + 1;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-purple-950 text-white p-6 sm:p-8 rounded-3xl shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-black text-indigo-400 uppercase tracking-widest mb-1">
            <TrendingUp className="w-4 h-4" />
            पत्रकारिता परफॉरमेंस एवं पाठक एनालिटिक्स (Performance Reports)
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white font-baloo">
            आपकी ख़बरों का इंगेजमेंट एवं पाठक रिपोर्ट
          </h2>
          <p className="text-xs text-slate-300 font-medium mt-1">
            देखें आपकी खबरों को कितने लोगों ने पढ़ा, सबसे लोकप्रिय खबरें और श्रेणीवार प्रदर्शन।
          </p>
        </div>

        <div className="bg-indigo-900/60 border border-indigo-700/50 p-3.5 rounded-2xl text-center">
          <span className="text-[10px] font-bold text-indigo-300 uppercase block">औसत पाठक प्रति खबर</span>
          <span className="text-2xl font-black text-white font-baloo">{avgViews.toLocaleString('hi-IN')}</span>
        </div>
      </div>

      {/* Overview Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Total Views */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl shrink-0">
            <Eye className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase block">कुल लाइव रीडर व्यूज़</span>
            <span className="text-2xl font-black text-slate-900 font-baloo">
              {totalViews.toLocaleString('hi-IN')}
            </span>
          </div>
        </div>

        {/* Total Published Stories */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl shrink-0">
            <FileCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase block">पब्लिश हुई ख़बरें</span>
            <span className="text-2xl font-black text-slate-900 font-baloo">
              {publishedNews.length}
            </span>
          </div>
        </div>

        {/* Highest Viewed Story */}
        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-4">
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl shrink-0">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold text-slate-500 uppercase block">सर्वश्रेष्ठ खबर रीडर रिकॉर्ड</span>
            <span className="text-2xl font-black text-slate-900 font-baloo">
              {(topStory?.viewsCount || 0).toLocaleString('hi-IN')}
            </span>
          </div>
        </div>
      </div>

      {/* Top News & Category Distribution Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Top Performing Stories List */}
        <div className="lg:col-span-8 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-orange-500" />
              <h3 className="text-base font-black text-slate-900 font-baloo">
                सर्वाधिक पढ़ी गई खबरें (Top Performing Articles)
              </h3>
            </div>
          </div>

          {/* Search and Sort Toolbar */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="खबर शीर्षक या स्थान से खोजें..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500 transition"
              />
            </div>

            <div>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-500 transition"
              >
                <option value="views">सर्वाधिक व्यूज़ (Highest Views First)</option>
                <option value="desc">नवीनतम पब्लिश (Newest Published)</option>
                <option value="asc">पुराना पब्लिश (Oldest Published)</option>
              </select>
            </div>
          </div>

          {filteredTopNews.length === 0 ? (
            <div className="py-8 text-center text-xs text-slate-400 font-bold">
              कोई खबर मेल नहीं खाती।
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredTopNews.slice(0, 7).map((item, idx) => (
                <div key={item._id || item.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-700 font-black text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <img
                      src={getNewsImageUrl(item, idx)}
                      alt={item.title}
                      className="w-11 h-11 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 line-clamp-1 font-baloo">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 font-medium">
                        📍 {[item.state, item.district, item.place].filter(Boolean).join(' > ') || item.place || ''} • {item.isBreaking ? '🔥 ताज़ा और ख़ास' : getCategoryDisplayName(item.category, categoriesList)}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <span className="text-xs font-black text-indigo-600 block">
                      {(item.viewsCount || 0).toLocaleString('hi-IN')} व्यूज़
                    </span>
                    <span className="text-[10px] text-slate-400 font-semibold">
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString('hi-IN') : 'हाल ही में'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Category Breakdown */}
        <div className="lg:col-span-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <PieChart className="w-5 h-5 text-indigo-600" />
            <h3 className="text-base font-black text-slate-900 font-baloo">
              श्रेणीवार वितरण (Category Distribution)
            </h3>
          </div>

          <div className="space-y-3">
            {Object.keys(categoryCounts).length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 font-bold">
                श्रेणी डेटा उपलब्ध नहीं है।
              </div>
            ) : (
              Object.entries(categoryCounts).map(([catName, count]) => {
                const pct = publishedNews.length > 0 ? Math.round((count / publishedNews.length) * 100) : 0;
                return (
                  <div key={catName} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-700">
                      <span>{catName}</span>
                      <span>{count} ख़बरें ({pct}%)</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full"
                        style={{ width: `${pct}%` }}
                      ></div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
