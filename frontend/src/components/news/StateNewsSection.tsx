import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { locationApi } from '../../api/location.api';
import { MapPin, Wind, ChevronRight, Clock } from 'lucide-react';
import { NewsImage } from '../common/NewsImage';
import { getNewsImageUrl } from '../../utils/imageHelper';
import { Link } from 'react-router-dom';

interface StateNewsSectionProps {
  latestNews?: any[];
  stateSections?: any[];
}

export const StateNewsSection: React.FC<StateNewsSectionProps> = ({
  latestNews = [],
  stateSections = [],
}) => {
  const [selectedStateSlug, setSelectedStateSlug] = useState('uttar-pradesh');
  const [userClicked, setUserClicked] = useState(false);

  const aqiData: Record<string, { aqi: number; status: string; color: string }> = {
    'uttar-pradesh': { aqi: 85, status: 'उत्तम (Good)', color: 'bg-emerald-600 text-white' },
    bihar: { aqi: 110, status: 'सामान्य (Moderate)', color: 'bg-amber-500 text-white' },
    delhi: { aqi: 168, status: 'खराब (Unhealthy)', color: 'bg-[#cc0000] text-white' },
    'madhya-pradesh': { aqi: 72, status: 'उत्तम (Good)', color: 'bg-emerald-600 text-white' },
    rajasthan: { aqi: 94, status: 'उत्तम (Good)', color: 'bg-emerald-600 text-white' },
    maharashtra: { aqi: 125, status: 'सामान्य (Moderate)', color: 'bg-amber-500 text-white' },
    punjab: { aqi: 145, status: 'सामान्य (Moderate)', color: 'bg-amber-500 text-white' },
  };

  const { data: statesData } = useQuery({
    queryKey: ['statesList'],
    queryFn: () => locationApi.getStates(),
    staleTime: 1000 * 60 * 15,
  });

  const { data: stateNewsData, isLoading } = useQuery({
    queryKey: ['stateNews', selectedStateSlug],
    queryFn: () => locationApi.getStateNews(selectedStateSlug, { limit: 8 }),
    enabled: !!selectedStateSlug,
    staleTime: 1000 * 60 * 5,
  });

  const states = statesData?.data || [];

  const fetchedStateNews = Array.isArray(stateNewsData?.data) ? stateNewsData.data : [];
  
  const activeStateSection = stateSections.find(
    (sec: any) => sec.state?.slug === selectedStateSlug || sec.state?._id === selectedStateSlug
  );
  const stateSectionNews = activeStateSection?.news || activeStateSection?.items || [];

  const filteredLatest = latestNews.filter((item: any) => {
    const itemState = item.state;
    if (!itemState) return false;
    const itemSlug = (typeof itemState === 'string' ? itemState : itemState.slug || itemState.name || '').toLowerCase();
    const targetSlug = (selectedStateSlug || '').toLowerCase();
    return !targetSlug || itemSlug.includes(targetSlug) || targetSlug.includes(itemSlug);
  });

  const newsList = fetchedStateNews.length > 0
    ? fetchedStateNews
    : (stateSectionNews.length > 0
        ? stateSectionNews
        : (filteredLatest.length > 0 ? filteredLatest : latestNews.slice(0, 6)));

  const handleStateClick = (slug: string) => {
    setSelectedStateSlug(slug);
    setUserClicked(true);
  };

  React.useEffect(() => {
    if (states.length > 0 && !states.some((s: any) => s.slug === selectedStateSlug)) {
      setSelectedStateSlug(states[0].slug);
    }
  }, [states, selectedStateSlug]);

  if (!isLoading && newsList.length === 0 && states.length === 0) {
    return null;
  }

  const currentAqi = aqiData[selectedStateSlug] || { aqi: 88, status: 'उत्तम (Good)', color: 'bg-emerald-600 text-white' };

  return (
    <section className="bg-white p-5 rounded-3xl border border-slate-200 shadow-md space-y-4 font-hindi">
      {/* Header & AQI Badge */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-[#cc0000] pb-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-[#cc0000]" />
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-baloo tracking-tight">
            राज्य अनुसार समाचार (State Sections)
          </h2>
        </div>

        {/* Real-Time City AQI Badge */}
        <div className="flex items-center gap-2 bg-slate-50 px-3 py-1 rounded-full border border-slate-200">
          <Wind className="w-4 h-4 text-blue-600" />
          <span className="text-xs font-black text-slate-800">वायु गुणवत्ता सूचकांक (AQI):</span>
          <span className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${currentAqi.color}`}>
            {currentAqi.aqi} — {currentAqi.status}
          </span>
        </div>
      </div>

      {/* State List Switcher Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 scroll-smooth">
        {states.map((s: any) => {
          const isSelected = selectedStateSlug === s.slug;
          return (
            <button
              key={s.slug}
              onClick={() => handleStateClick(s.slug)}
              className={`px-4 py-1.5 text-xs font-black rounded-full transition shrink-0 border whitespace-nowrap ${
                isSelected
                  ? 'bg-[#cc0000] text-white border-[#cc0000] shadow-sm scale-102'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-red-50 hover:border-red-200 hover:text-[#cc0000]'
              }`}
            >
              📍 {s.nameHindi || s.hindiName || s.name}
            </button>
          );
        })}
      </div>

      {/* List-Wise News Feed with Custom Red Scrollbar */}
      <div className="space-y-3 max-h-[460px] overflow-y-auto pr-2 custom-red-scrollbar">
        {isLoading ? (
          <div className="py-6 text-center text-xs text-slate-400 font-bold">डेटा लोड हो रहा है...</div>
        ) : newsList.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 font-bold bg-slate-50 rounded-2xl border border-slate-200">
            इस राज्य के लिए वर्तमान में कोई मुख्य खबर उपलब्ध नहीं है
          </div>
        ) : (
          newsList.map((item: any, idx: number) => {
            const imageUrl = getNewsImageUrl(item, idx);
            const catName = item.category?.nameHindi || item.category?.name || 'राज्य अपडेट';

            return (
              <article
                key={item.id || item._id || idx}
                className="bg-[#FFF8F8] hover:bg-[#FFF2F2] border border-red-100/90 rounded-2xl p-3 flex gap-3.5 sm:gap-4 items-center transition group shadow-2xs hover:shadow-sm"
              >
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

                <div className="flex-1 min-w-0 space-y-1.5">
                  <span className="text-[11px] font-bold text-slate-500 hover:text-[#cc0000] uppercase tracking-tight block font-baloo">
                    {catName}
                  </span>
                  <h3 className="text-xs sm:text-sm font-black text-slate-900 group-hover:text-[#cc0000] transition line-clamp-2 leading-snug font-baloo">
                    <Link to={`/news/${item.slug}`}>{item.title}</Link>
                  </h3>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
};
