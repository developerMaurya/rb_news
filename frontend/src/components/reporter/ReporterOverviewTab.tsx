import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '../../api/category.api';
import { getCategoryDisplayName } from '../../utils/categoryHelper';
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Eye, 
  TrendingUp, 
  Sparkles, 
  BarChart3,
  Globe,
  Search
} from 'lucide-react';
import { NewsItem } from '../../types';

interface ReporterOverviewTabProps {
  newsList: NewsItem[];
  onNavigateTab: (tab: string) => void;
}

export const ReporterOverviewTab: React.FC<ReporterOverviewTabProps> = ({
  newsList,
  onNavigateTab,
}) => {
  const [timelineSearch, setTimelineSearch] = useState('');
  const [timelineSort, setTimelineSort] = useState<'desc' | 'asc' | 'views'>('desc');

  // Fetch DB Categories for name resolution
  const { data: categoryData } = useQuery({
    queryKey: ['dbCategories'],
    queryFn: () => categoryApi.getCategories(),
  });
  const categoriesList = categoryData?.data || [];

  const totalSubmissions = newsList.length;
  
  const publishedCount = newsList.filter(
    (item) => item.status === 'PUBLISHED'
  ).length;

  const approvedCount = newsList.filter(
    (item) => item.status === 'APPROVED'
  ).length;

  const pendingCount = newsList.filter(
    (item) => item.status === 'SUBMITTED' || item.status === 'IN_REVIEW'
  ).length;

  const rejectedCount = newsList.filter(
    (item) => item.status === 'REJECTED'
  ).length;

  const draftCount = newsList.filter(
    (item) => item.status === 'DRAFT'
  ).length;

  const totalViews = newsList.reduce((acc, item) => acc + (item.viewsCount || 0), 0);

  // Status percentages for visual progress bars
  const publishedPct = totalSubmissions > 0 ? Math.round((publishedCount / totalSubmissions) * 100) : 0;
  const approvedPct = totalSubmissions > 0 ? Math.round((approvedCount / totalSubmissions) * 100) : 0;
  const pendingPct = totalSubmissions > 0 ? Math.round((pendingCount / totalSubmissions) * 100) : 0;
  const rejectedPct = totalSubmissions > 0 ? Math.round((rejectedCount / totalSubmissions) * 100) : 0;
  const draftPct = totalSubmissions > 0 ? Math.round((draftCount / totalSubmissions) * 100) : 0;

  // Filtered and sorted activity list
  const filteredActivityList = useMemo(() => {
    return newsList
      .filter((item) => {
        if (!timelineSearch) return true;
        const matchTitle = item.title?.toLowerCase().includes(timelineSearch.toLowerCase());
        const matchPlace = item.place?.toLowerCase().includes(timelineSearch.toLowerCase());
        return matchTitle || matchPlace;
      })
      .sort((a, b) => {
        if (timelineSort === 'views') {
          return (b.viewsCount || 0) - (a.viewsCount || 0);
        } else if (timelineSort === 'asc') {
          return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
        } else {
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        }
      })
      .slice(0, 8);
  }, [newsList, timelineSearch, timelineSort]);

  return (
    <div className="space-y-6">
      {/* Metric Stat Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
        {/* Total Submissions */}
        <div 
          onClick={() => onNavigateTab('submissions')}
          className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">कुल सबमिट</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl group-hover:scale-110 transition">
              <FileText className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900 font-baloo">{totalSubmissions}</div>
          <p className="text-[10px] text-slate-400 mt-1 font-medium">समस्त सबमिशन</p>
        </div>

        {/* Published */}
        <div 
          onClick={() => onNavigateTab('submissions')}
          className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-emerald-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">पब्लिश हुई</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl group-hover:scale-110 transition">
              <Globe className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-emerald-700 font-baloo">{publishedCount}</div>
          <p className="text-[10px] text-emerald-600/80 mt-1 font-medium">{publishedPct}% सफलता दर</p>
        </div>

        {/* Pending Review */}
        <div 
          onClick={() => onNavigateTab('submissions')}
          className="bg-white p-4 rounded-2xl border border-amber-200 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-amber-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">समीक्षाधीन</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl group-hover:scale-110 transition">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-amber-700 font-baloo">{pendingCount}</div>
          <p className="text-[10px] text-amber-600/80 mt-1 font-medium">सब-एडमिन रिव्यु</p>
        </div>

        {/* Approved */}
        <div 
          onClick={() => onNavigateTab('submissions')}
          className="bg-white p-4 rounded-2xl border border-teal-200 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-teal-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">स्वीकृत</span>
            <div className="p-2 bg-teal-50 text-teal-600 rounded-xl group-hover:scale-110 transition">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-teal-700 font-baloo">{approvedCount}</div>
          <p className="text-[10px] text-teal-600/80 mt-1 font-medium">पब्लिश हेतु तैयार</p>
        </div>

        {/* Rejected */}
        <div 
          onClick={() => onNavigateTab('submissions')}
          className="bg-white p-4 rounded-2xl border border-rose-200 shadow-sm hover:shadow-md transition cursor-pointer group"
        >
          <div className="flex items-center justify-between text-rose-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700">अस्वीकृत</span>
            <div className="p-2 bg-rose-50 text-rose-600 rounded-xl group-hover:scale-110 transition">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-rose-700 font-baloo">{rejectedCount}</div>
          <p className="text-[10px] text-rose-600/80 mt-1 font-medium">सुधार अपेक्षित</p>
        </div>

        {/* Total Views */}
        <div className="bg-white p-4 rounded-2xl border border-indigo-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between text-indigo-600 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">कुल पाठकों की संख्या</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <Eye className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-indigo-700 font-baloo">{totalViews.toLocaleString('hi-IN')}</div>
          <p className="text-[10px] text-indigo-600/80 mt-1 font-medium">लाइव रीडर व्यूज़</p>
        </div>
      </div>

      {/* Visual Status Progress Breakdown & Performance Meter */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Progress Meters */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-blue-600" />
              <h3 className="text-base font-black text-slate-900 font-baloo">
                समाचार स्थिति विवरण (Status Meter & Breakdown)
              </h3>
            </div>
            <span className="text-xs text-slate-500 font-semibold bg-slate-100 px-3 py-1 rounded-full">
              कुल {totalSubmissions} ख़बरें
            </span>
          </div>

          <div className="space-y-4 pt-2">
            {/* Published Meter */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                  पब्लिश लाइव ख़बरें (Published)
                </span>
                <span>{publishedCount} ({publishedPct}%)</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                  style={{ width: `${publishedPct}%` }}
                ></div>
              </div>
            </div>

            {/* Pending Meter */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
                  समीक्षाधीन (Under Review)
                </span>
                <span>{pendingCount} ({pendingPct}%)</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-500"
                  style={{ width: `${pendingPct}%` }}
                ></div>
              </div>
            </div>

            {/* Approved Meter */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
                  स्वीकृत (Approved / Pre-Publish)
                </span>
                <span>{approvedCount} ({approvedPct}%)</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 rounded-full transition-all duration-500"
                  style={{ width: `${approvedPct}%` }}
                ></div>
              </div>
            </div>

            {/* Rejected Meter */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                  अस्वीकृत ख़बरें (Rejected)
                </span>
                <span>{rejectedCount} ({rejectedPct}%)</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-gradient-to-r from-rose-500 to-red-400 rounded-full transition-all duration-500"
                  style={{ width: `${rejectedPct}%` }}
                ></div>
              </div>
            </div>

            {/* Draft Meter */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-400"></span>
                  ड्राफ्ट (Draft)
                </span>
                <span>{draftCount} ({draftPct}%)</span>
              </div>
              <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-slate-400 rounded-full transition-all duration-500"
                  style={{ width: `${draftPct}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Reporter Guidelines / Tips */}
        <div className="bg-gradient-to-br from-blue-900 to-slate-900 text-white p-6 rounded-3xl shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black text-amber-400 uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4" />
              संवाददाता निर्देश व सुझाव
            </div>
            <h4 className="text-lg font-black text-white font-baloo leading-snug">
              गुणवत्तायुक्त और सटीक पत्रकारिता के लिए मुख्य बिंदु
            </h4>
            <ul className="text-xs text-slate-300 space-y-2.5 mt-3 font-medium">
              <li className="flex items-start gap-2">
                <span className="text-amber-400 font-bold">•</span>
                खबर का शीर्षक संक्षिप्त, आकर्षक एवं 5W1H नियमों के अनुसार लिखें।
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-400 font-bold">•</span>
                स्थान (जिला व तहसील) और श्रेणी का चयन अवश्य करें ताकि खबर सही जगह दिखे।
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-400 font-bold">•</span>
                उच्च रिज़ॉल्यूशन फोटो एवं वीडियो लिंक संलग्न करें।
              </li>
            </ul>
          </div>

          <button
            onClick={() => onNavigateTab('create')}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black text-xs py-3 px-4 rounded-2xl shadow-lg transition flex items-center justify-center gap-2"
          >
            <span>नई खबर अभी लिखें (Write News)</span>
            <TrendingUp className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Recent Submissions Quick List with Search & Sort Toolbar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3">
          <h3 className="text-base font-black text-slate-900 font-baloo">
            हाल की सबमिट खबरें (Recent Activity Timeline)
          </h3>
          
          <button
            onClick={() => onNavigateTab('submissions')}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 hover:underline"
          >
            सभी खबरें देखें ({totalSubmissions}) →
          </button>
        </div>

        {/* Timeline Search & Sort Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="गतिविधि सूची में खोजें..."
              value={timelineSearch}
              onChange={(e) => setTimelineSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500 transition"
            />
          </div>

          <div>
            <select
              value={timelineSort}
              onChange={(e) => setTimelineSort(e.target.value as any)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500 transition"
            >
              <option value="desc">नवीनतम पहले (Newest First)</option>
              <option value="asc">पुराना पहले (Oldest First)</option>
              <option value="views">सर्वाधिक व्यूज़ (Most Viewed)</option>
            </select>
          </div>
        </div>

        {filteredActivityList.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 font-bold">
            कोई गतिविधि मेल नहीं खाती।
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredActivityList.map((item) => {
              const isApproved = item.status === 'APPROVED' || item.status === 'PUBLISHED';
              const isPending = item.status === 'SUBMITTED' || item.status === 'IN_REVIEW';
              const isRejected = item.status === 'REJECTED';

              return (
                <div key={item._id || item.id} className="py-3 flex items-center justify-between gap-4">
                  <div className="min-w-0 flex-1 space-y-1">
                    <span className="text-[10px] font-black text-blue-600 uppercase tracking-wide">
                      📍 {[item.state, item.district, item.place].filter(Boolean).join(' > ') || item.place || ''} • {item.isBreaking ? '🔥 ताज़ा और ख़ास' : getCategoryDisplayName(item.category, categoriesList)}
                    </span>
                    <h4 className="text-xs sm:text-sm font-extrabold text-slate-800 line-clamp-1 font-baloo">
                      {item.title}
                    </h4>
                    <p className="text-[11px] text-slate-400 font-medium">
                      तारीख: {item.createdAt ? new Date(item.createdAt).toLocaleDateString('hi-IN') : 'हाल ही में'}
                    </p>
                  </div>

                  <div className="shrink-0">
                    {isApproved && (
                      <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-black px-2.5 py-1 rounded-full flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                        <span>स्वीकृत / पब्लिश</span>
                      </span>
                    )}
                    {isPending && (
                      <span className="bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-black px-2.5 py-1 rounded-full flex items-center gap-1">
                        <Clock className="w-3 h-3 text-amber-600" />
                        <span>समीक्षाधीन</span>
                      </span>
                    )}
                    {isRejected && (
                      <span className="bg-rose-100 text-rose-800 border border-rose-300 text-[10px] font-black px-2.5 py-1 rounded-full flex items-center gap-1">
                        <XCircle className="w-3 h-3 text-rose-600" />
                        <span>अस्वीकृत</span>
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
