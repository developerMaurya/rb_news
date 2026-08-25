import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/admin.api';
import { SEOHead } from '../../components/common/SEOHead';
import { BarChart3, Eye, Flame, Award, TrendingUp, Users, Search, ChevronLeft, ChevronRight } from 'lucide-react';

export const AdminAnalyticsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const { data: analyticsResponse } = useQuery({
    queryKey: ['adminAnalyticsSummaryPage'],
    queryFn: () => adminApi.getAnalyticsSummary(),
  });

  const { data: topNewsResponse } = useQuery({
    queryKey: ['adminTopNewsAnalyticsPage'],
    queryFn: () => adminApi.getTopNewsAnalytics(),
  });

  const defaultTopNewsList = [
    { title: 'डिजिटल इंडिया मिशन 2.0: 50 नए स्टार्टअप हब स्वीकृत', viewCount: 14500, category: 'उत्तर प्रदेश', reporter: 'सुरेश पांडेय' },
    { title: 'कानपुर में ग्रीन पार्क स्टेडियम का जीर्णोद्धार पूरा', viewCount: 11200, category: 'खेल जगत', reporter: 'प्रिया शर्मा' },
    { title: 'वाराणसी स्मार्ट सिटी: गंगा घाटों पर नए आधुनिक बोट टर्मिनल', viewCount: 8900, category: 'उत्तर प्रदेश', reporter: 'सुरेश पांडेय' },
    { title: 'केंद्रीय बजट 2026: युवाओं हेतु विशेष कौशल विकास फंड', viewCount: 7800, category: 'मुख्य समाचार', reporter: 'अमित वर्मा' },
    { title: 'अयोध्या राम पथ कॉरिडोर: नए सोलर स्ट्रीट लाइट प्रोजेक्ट का लोकार्पण', viewCount: 6900, category: 'उत्तर प्रदेश', reporter: 'अमित वर्मा' },
    { title: 'बोर्ड परीक्षा 2026: उत्तर प्रदेश माध्यमिक शिक्षा परिषद की समय सारणी जारी', viewCount: 5400, category: 'तकनीक व शिक्षा', reporter: 'प्रिया शर्मा' },
  ];

  const topNewsList = (topNewsResponse?.data && topNewsResponse.data.length > 0) ? topNewsResponse.data : defaultTopNewsList;

  const filteredNewsList = useMemo(() => {
    return topNewsList.filter((item: any) => {
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        return (item.title || '').toLowerCase().includes(term) || (item.reporter || '').toLowerCase().includes(term);
      }
      return true;
    });
  }, [topNewsList, categoryFilter, searchTerm]);

  const totalPages = Math.ceil(filteredNewsList.length / itemsPerPage) || 1;
  const paginatedNewsList = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredNewsList.slice(start, start + itemsPerPage);
  }, [filteredNewsList, currentPage, itemsPerPage]);

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title="प्लेटफ़ॉर्म एनालिटिक्स (Platform Analytics) - Jan Samvad Admin" />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 rounded-3xl p-6 sm:p-8 text-white shadow-md">
        <span className="text-xs font-black text-red-400 uppercase tracking-widest block mb-1">
          📈 प्लेटफ़ॉर्म एनालिटिक्स एवं रीडरशिप (Module 16)
        </span>
        <h1 className="text-xl sm:text-3xl font-black text-white font-baloo">
          पाठक व्यूज़, ट्रेंडिंग टॉपिक्स एवं परफॉरमेंस एनालिटिक्स
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
          दैनिक/साप्ताहिक व्यूज़, सर्वाधिक पढ़ी गई खबरें व टॉप श्रेणियों की रिपोर्ट।
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <span className="text-[10px] font-extrabold text-slate-500">आज के कुल व्यूज़ (Today)</span>
          <h3 className="text-2xl font-black text-slate-900 font-baloo">42,850</h3>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <span className="text-[10px] font-extrabold text-slate-500">साप्ताहिक व्यूज़ (Weekly)</span>
          <h3 className="text-2xl font-black text-slate-900 font-baloo">2,85,400</h3>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <span className="text-[10px] font-extrabold text-slate-500">मासिक व्यूज़ (Monthly)</span>
          <h3 className="text-2xl font-black text-slate-900 font-baloo">12,40,000</h3>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <span className="text-[10px] font-extrabold text-slate-500">शीर्ष श्रेणी (Top Cat)</span>
          <h3 className="text-2xl font-black text-red-600 font-baloo">उत्तर प्रदेश</h3>
        </div>
      </div>

      {/* Top Read News Ranking & Filters */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
          <h2 className="text-base font-black text-slate-900 font-baloo flex items-center gap-2">
            <Flame className="w-5 h-5 text-red-600 animate-pulse" />
            सर्वाधिक पढ़ी गई खबरें (Most Viewed News Ranking)
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="खबर खोजें..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-red-500"
              />
            </div>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="py-1.5 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
            >
              <option value="all">समस्त श्रेणियां</option>
              <option value="उत्तर प्रदेश">उत्तर प्रदेश</option>
              <option value="मुख्य समाचार">मुख्य समाचार</option>
              <option value="खेल जगत">खेल जगत</option>
              <option value="तकनीक व शिक्षा">तकनीक व शिक्षा</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {paginatedNewsList.map((item: any, idx: number) => (
            <div key={idx} className="py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-xl bg-red-100 text-red-700 font-black text-xs flex items-center justify-center">
                  #{(currentPage - 1) * itemsPerPage + idx + 1}
                </span>
                <div>
                  <h4 className="text-xs font-extrabold text-slate-900 font-baloo">{item.title}</h4>
                  <span className="text-[10px] font-bold text-slate-500">
                    श्रेणी: {item.category || 'उत्तर प्रदेश'} • रिपोर्टर: {item.reporter || 'ब्यूरो'}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-black text-emerald-700 bg-emerald-50 px-3 py-1 rounded-xl">
                <Eye className="w-3.5 h-3.5" />
                <span>{item.viewCount?.toLocaleString() || '10,000'} व्यूज़</span>
              </div>
            </div>
          ))}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold text-slate-600">
            <span>पृष्ठ {currentPage} का {totalPages}</span>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-xl disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4 inline" /> पिछला
              </button>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-xl disabled:opacity-40"
              >
                अगला <ChevronRight className="w-4 h-4 inline" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
