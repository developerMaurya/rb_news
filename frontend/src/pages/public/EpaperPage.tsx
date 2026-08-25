import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { epaperApi } from '../../api/epaper.api';
import { EPaperPage } from '../../types';
import { NewsImage } from '../../components/common/NewsImage';
import { PageLoader } from '../../components/common/PageLoader';
import { SEOHead } from '../../components/common/SEOHead';
import { formatHindiDate } from '../../utils/dateFormatter';
import { FileText, Download, Calendar, ChevronLeft, ChevronRight, MapPin, Printer } from 'lucide-react';

import { API_BASE_URL } from '../../api/config';

export const EpaperPage: React.FC = () => {
  const [selectedPageIndex, setSelectedPageIndex] = useState(0);
  const [selectedEditionId, setSelectedEditionId] = useState<string | null>(null);

  const { data: latestResponse, isLoading: isLatestLoading } = useQuery({
    queryKey: ['latestEpaper'],
    queryFn: () => epaperApi.getLatestEpaper(),
    staleTime: 1000 * 60 * 15,
  });

  const { data: pastResponse, isLoading: isListLoading } = useQuery({
    queryKey: ['pastEpapersList'],
    queryFn: () => epaperApi.getEpapers({ limit: 12 }),
    staleTime: 1000 * 60 * 15,
  });

  const isLoading = isLatestLoading || isListLoading;

  if (isLoading) return <PageLoader message="दैनिक ई-पेपर संस्करण लोड हो रहे हैं..." />;

  const allEpapers = pastResponse?.data || (latestResponse?.data ? [latestResponse.data] : []);
  const activeEpaper = selectedEditionId
    ? allEpapers.find((e) => (e.id || e._id) === selectedEditionId) || latestResponse?.data || allEpapers[0]
    : latestResponse?.data || allEpapers[0];

  const defaultPages: EPaperPage[] = [
    { pageNumber: 1, title: 'मुख्य पृष्ठ (Front Page)', imageUrl: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200&auto=format&fit=crop&q=80' },
    { pageNumber: 2, title: 'राज्य एवं प्रदेश (State News)', imageUrl: 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1200&auto=format&fit=crop&q=80' },
    { pageNumber: 3, title: 'व्यापार व सम्पादकीय (Editorial)', imageUrl: 'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=1200&auto=format&fit=crop&q=80' },
    { pageNumber: 4, title: 'खेल एवं मनोरंजन (Sports)', imageUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1200&auto=format&fit=crop&q=80' },
  ];

  const formatEditionName = (ed: any) => {
    if (!ed) return 'मुख्य संस्करण';
    if (ed.editionName && ed.editionName !== ed.title) return ed.editionName;
    if (ed.city) return `${ed.city} संस्करण`;
    if (ed.title) {
      return ed.title.replace(/^जन संवाद\s*—\s*/i, '').replace(/\s*\(\d+.*?\)$/i, '').trim();
    }
    return 'मुख्य संस्करण';
  };

  const pages: EPaperPage[] = activeEpaper?.pages && activeEpaper.pages.length > 0 ? activeEpaper.pages : defaultPages;
  const currentPage = pages[selectedPageIndex] || pages[0];
  const pageImgUrl = currentPage?.imageUrl || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=1200&auto=format&fit=crop&q=80';

  const rawPdfUrl = activeEpaper?.pdfUrl || '';
  const targetPdfUrl = rawPdfUrl.startsWith('/api')
    ? `${API_BASE_URL.replace(/\/api\/v1$/, '')}${rawPdfUrl}`
    : rawPdfUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';

  return (
    <div className="space-y-8 font-hindi max-w-7xl mx-auto px-2 sm:px-4 py-4">
      <SEOHead
        title="जन संवाद ई-पेपर — Daily Digital E-Paper Edition"
        description="जन संवाद दैनिक ई-पेपर - घर बैठे पढ़ें डिजिटल प्रारूप में वाराणसी, लखनऊ एवं प्रयागराज का दैनिक अखबार।"
      />

      {/* Top Banner with Dynamic Edition Selector */}
      <div className="bg-gradient-to-r from-red-700 via-slate-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-md flex flex-wrap items-center justify-between gap-6 border border-red-800/40">
        <div className="space-y-2 max-w-2xl">
          <div className="flex items-center gap-2 text-xs font-black text-amber-300 uppercase tracking-widest">
            <FileText className="w-4 h-4 text-amber-400" />
            <span>डिजिटल दैनिक ई-पेपर (Official E-Paper)</span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight font-baloo">
            जन संवाद दैनिक ई-पेपर
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 font-semibold flex items-center gap-3 flex-wrap">
            <span className="flex items-center gap-1.5 text-amber-300">
              <Calendar className="w-4 h-4 text-amber-400" />
              {formatHindiDate(activeEpaper?.editionDate || new Date())}
            </span>
            <span className="flex items-center gap-1 text-red-200 bg-red-950/60 px-3 py-1 rounded-full border border-red-800/50">
              <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{formatEditionName(activeEpaper)}</span>
            </span>
          </p>
        </div>

        {/* Action Controls: Edition Dropdown + PDF Download */}
        <div className="flex flex-col sm:flex-row items-center gap-3 w-full lg:w-auto">
          {allEpapers.length > 0 && (
            <div className="w-full sm:w-auto">
              <select
                value={selectedEditionId || (activeEpaper?.id || activeEpaper?._id || '')}
                onChange={(e) => {
                  setSelectedEditionId(e.target.value);
                  setSelectedPageIndex(0);
                }}
                className="w-full sm:w-auto bg-slate-800 text-white text-xs font-black px-4 py-3 rounded-xl border border-slate-700 focus:outline-none cursor-pointer shadow-xs"
              >
                {allEpapers.map((ed) => (
                  <option key={ed.id || ed._id} value={ed.id || ed._id} className="bg-slate-900 text-white">
                    {formatEditionName(ed)} — {formatHindiDate(ed.editionDate)}
                  </option>
                ))}
              </select>
            </div>
          )}

          <a
            href={targetPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            download
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#cc0000] hover:bg-red-700 text-white text-xs sm:text-sm font-black px-6 py-3 rounded-xl shadow-md transition shrink-0 border border-red-500"
          >
            <Download className="w-4 h-4" />
            <span>पूरा ई-पेपर PDF डाउनलोड करें</span>
          </a>
        </div>
      </div>

      {/* Page Reader Viewer */}
      <div className="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200 shadow-md space-y-4 font-hindi">
        {/* Page Selector Tabs */}
        <div className="flex flex-wrap items-center justify-between border-b border-slate-200 pb-3 gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-slate-800 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
              पृष्ठ {selectedPageIndex + 1} / {pages.length}
            </span>
            <span className="text-xs font-bold text-red-600 hidden sm:inline-block">
              {currentPage?.title || `पृष्ठ ${selectedPageIndex + 1}`}
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
            {pages.map((p: any, idx: number) => (
              <button
                key={idx}
                onClick={() => setSelectedPageIndex(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition border shrink-0 ${
                  selectedPageIndex === idx
                    ? 'bg-[#cc0000] text-white border-[#cc0000] shadow-2xs'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-red-50 hover:text-red-700'
                }`}
              >
                पृष्ठ {p.pageNumber || idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Main Newspaper Page Viewer Container */}
        <div className="relative flex items-center justify-center bg-slate-950 rounded-2xl p-3 min-h-[65vh] border border-slate-800 shadow-inner">
          {selectedPageIndex > 0 && (
            <button
              onClick={() => setSelectedPageIndex(selectedPageIndex - 1)}
              className="absolute left-3 top-1/2 -translate-y-1/2 bg-slate-900/90 hover:bg-[#cc0000] text-white p-3 rounded-full shadow-2xl transition border border-slate-700 z-10"
              title="पिछला पृष्ठ"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <div className="flex flex-col items-center max-w-full">
            <NewsImage
              src={pageImgUrl}
              alt={`जन संवाद ई-पेपर पृष्ठ ${selectedPageIndex + 1}`}
              aspectRatio="none"
              objectFit="object-contain"
              className="max-h-[82vh] w-auto rounded-lg shadow-2xl transition duration-300"
            />
          </div>

          {selectedPageIndex < pages.length - 1 && (
            <button
              onClick={() => setSelectedPageIndex(selectedPageIndex + 1)}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-slate-900/90 hover:bg-[#cc0000] text-white p-3 rounded-full shadow-2xl transition border border-slate-700 z-10"
              title="अगला पृष्ठ"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>

        {/* Bottom Viewer Action Footer */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
          <span className="text-slate-500 font-bold">
            💡 किसी भी पृष्ठ पर क्लिक करके ज़ूम करें या पूरा PDF डाउनलोड करें।
          </span>
          <a
            href={targetPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            download
            className="flex items-center gap-1 text-[#cc0000] font-black hover:underline"
          >
            <Download className="w-4 h-4" />
            <span>PDF डाउनलोड करें</span>
          </a>
        </div>

        {/* Page News Highlights Section from MongoDB */}
        {currentPage?.articles && currentPage.articles.length > 0 && (
          <div className="mt-6 pt-6 border-t border-slate-200 space-y-4">
            <h3 className="text-base font-black text-slate-900 font-baloo flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#cc0000]" />
              <span>पृष्ठ {selectedPageIndex + 1} के प्रमुख समाचार (Page Content Highlights from MongoDB)</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentPage.articles.map((art: any, aIdx: number) => (
                <div
                  key={aIdx}
                  className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 hover:bg-red-50/50 transition duration-200"
                >
                  <div className="flex items-center justify-between">
                    <span className="bg-[#cc0000] text-white text-[10px] font-black px-2.5 py-0.5 rounded-full">
                      {art.category || 'समाचार'}
                    </span>
                    {art.author && (
                      <span className="text-[11px] font-bold text-slate-500">
                        ✍️ {art.author}
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-black text-slate-900 font-baloo leading-snug">
                    {art.headline}
                  </h4>
                  {art.subHeadline && (
                    <p className="text-xs font-bold text-slate-700 leading-normal">
                      {art.subHeadline}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">
                    {art.content}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Past E-Paper Editions Archive Grid */}
      {allEpapers.length > 0 && (
        <section className="space-y-4 pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between pb-1 border-b-2 border-[#cc0000]">
            <h3 className="text-xl font-black text-slate-900 font-baloo flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#cc0000]" />
              सभी ई-पेपर संस्करण आर्काइव (All E-Paper Editions)
            </h3>
            <span className="text-xs font-bold text-slate-500">
              कुल संस्करण: {allEpapers.length}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {allEpapers.map((edition) => {
              const edId = edition.id || edition._id || null;
              const edPdf = edition.pdfUrl || 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf';
              const edCover = edition.imageUrl || edition.pages?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600&auto=format&fit=crop&q=80';

              return (
                <div
                  key={edId || Math.random()}
                  className="bg-white p-4 rounded-3xl border border-slate-200 shadow-md hover:border-red-300 transition duration-300 flex flex-col justify-between space-y-3 group"
                >
                  <div className="space-y-2">
                    <div className="relative overflow-hidden rounded-2xl bg-slate-100 aspect-[3/4] border border-slate-200">
                      <img
                        src={edCover}
                        alt={edition.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                      <span className="absolute top-2 left-2 bg-[#cc0000] text-white font-black text-[10px] px-2.5 py-0.5 rounded-full shadow-md">
                        {edition.city || edition.editionName || 'संस्करण'}
                      </span>
                    </div>

                    <h4 className="text-sm font-black text-slate-900 font-baloo line-clamp-1 group-hover:text-[#cc0000] transition">
                      {formatEditionName(edition)}
                    </h4>
                    <span className="text-xs text-slate-500 font-bold flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {formatHindiDate(edition.editionDate)}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() => {
                        if (edId) {
                          setSelectedEditionId(edId);
                          setSelectedPageIndex(0);
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }
                      }}
                      className="flex-1 text-center bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-black py-2 rounded-xl transition"
                    >
                      पढ़ें
                    </button>
                    <a
                      href={edPdf}
                      target="_blank"
                      rel="noopener noreferrer"
                      download
                      className="flex-1 inline-flex items-center justify-center gap-1 bg-[#cc0000] hover:bg-red-700 text-white text-xs font-black py-2 rounded-xl transition shadow-2xs"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>डाउनलोड</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
};
