import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '../../api/category.api';
import { getCategoryDisplayName } from '../../utils/categoryHelper';
import { 
  Search, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Edit3, 
  Eye, 
  Trash2, 
  ChevronLeft, 
  ChevronRight, 
  FileText,
  X,
  ExternalLink
} from 'lucide-react';
import { NewsItem } from '../../types';
import { getNewsImageUrl } from '../../utils/imageHelper';

interface ReporterSubmissionsTableProps {
  newsList: NewsItem[];
  isLoading: boolean;
  onEdit: (item: NewsItem) => void;
  onDeleteDraft?: (id: string) => void;
  onNavigateCreate: () => void;
}

export const ReporterSubmissionsTable: React.FC<ReporterSubmissionsTableProps> = ({
  newsList,
  isLoading,
  onEdit,
  onDeleteDraft,
  onNavigateCreate,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc' | 'title' | 'views'>('desc');
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 8;

  // Fetch Categories for ID resolution
  const { data: categoryData } = useQuery({
    queryKey: ['dbCategories'],
    queryFn: () => categoryApi.getCategories(),
  });
  const categoriesList = categoryData?.data || [];

  // Selected news item for preview modal
  const [previewItem, setPreviewItem] = useState<NewsItem | null>(null);

  // Filter and sort news items
  const filteredList = useMemo(() => {
    return newsList
      .filter((item) => {
        // Search term matching title, place, category, or summary
        const titleMatch = item.title?.toLowerCase().includes(searchTerm.toLowerCase());
        const placeMatch = item.place?.toLowerCase().includes(searchTerm.toLowerCase());
        const summaryMatch = item.summary?.toLowerCase().includes(searchTerm.toLowerCase());
        if (searchTerm && !titleMatch && !placeMatch && !summaryMatch) return false;

        // Status filter
        if (statusFilter !== 'ALL') {
          if (statusFilter === 'PENDING') {
            if (item.status !== 'SUBMITTED' && item.status !== 'IN_REVIEW') return false;
          } else if (statusFilter === 'APPROVED') {
            if (item.status !== 'APPROVED' && item.status !== 'PUBLISHED') return false;
          } else {
            if (item.status !== statusFilter) return false;
          }
        }

        // Date range filter
        if (startDate) {
          const itemDate = new Date(item.createdAt || 0);
          const start = new Date(startDate);
          if (itemDate < start) return false;
        }
        if (endDate) {
          const itemDate = new Date(item.createdAt || 0);
          const end = new Date(endDate);
          end.setHours(23, 59, 59, 999);
          if (itemDate > end) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'views') {
          return (b.viewsCount || b.viewCount || b.views || 0) - (a.viewsCount || a.viewCount || a.views || 0);
        } else if (sortOrder === 'title') {
          return (a.title || '').localeCompare(b.title || '');
        } else if (sortOrder === 'asc') {
          return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
        } else {
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        }
      });
  }, [newsList, searchTerm, statusFilter, startDate, endDate, sortOrder]);

  // Pagination calculation
  const totalPages = Math.ceil(filteredList.length / itemsPerPage) || 1;
  const paginatedList = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return filteredList.slice(startIdx, startIdx + itemsPerPage);
  }, [filteredList, currentPage]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const clearFilters = () => {
    setSearchTerm('');
    setStatusFilter('ALL');
    setStartDate('');
    setEndDate('');
    setSortOrder('desc');
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Controls Toolbar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-black text-slate-900 font-baloo">
              मेरी सबमिट खबरें (My Submissions & Drafts)
            </h2>
            <span className="bg-blue-100 text-blue-800 text-xs font-black px-2.5 py-0.5 rounded-full">
              {filteredList.length}
            </span>
          </div>

          <button
            onClick={onNavigateCreate}
            className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs px-4 py-2.5 rounded-full shadow transition flex items-center gap-2"
          >
            <span>+ नई खबर जोड़ें</span>
          </button>
        </div>

        {/* Search, Status Filter, Sort Order, Date Pickers Toolbar */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 pt-2">
          {/* Search Input */}
          <div className="lg:col-span-3 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="शीर्षक, स्थान या सारांश खोजें..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition"
            />
          </div>

          {/* Status Filter Dropdown */}
          <div className="lg:col-span-3">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition"
            >
              <option value="ALL">सभी स्थितियां (All Statuses)</option>
              <option value="PENDING">समीक्षाधीन (Pending Review)</option>
              <option value="APPROVED">स्वीकृत / पब्लिश (Approved/Live)</option>
              <option value="DRAFT">ड्राफ्ट (Draft)</option>
              <option value="REJECTED">अस्वीकृत (Rejected)</option>
            </select>
          </div>

          {/* Sorting Dropdown */}
          <div className="lg:col-span-2">
            <select
              value={sortOrder}
              onChange={(e) => {
                setSortOrder(e.target.value as any);
                setCurrentPage(1);
              }}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition"
            >
              <option value="desc">नवीनतम पहले (Newest First)</option>
              <option value="asc">पुराना पहले (Oldest First)</option>
              <option value="views">सर्वाधिक व्यूज़ (Most Viewed)</option>
              <option value="title">शीर्षक अ-ज़ (Title A-Z)</option>
            </select>
          </div>

          {/* Start Date */}
          <div className="lg:col-span-2 relative">
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full py-2.5 px-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500 transition"
            />
          </div>

          {/* End Date */}
          <div className="lg:col-span-1 relative">
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full py-2.5 px-2 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-700 focus:outline-none focus:border-blue-500 transition"
            />
          </div>

          {/* Clear Filter Button */}
          <div className="lg:col-span-1 flex items-center justify-end">
            <button
              onClick={clearFilters}
              title="फिल्टर रीसेट करें"
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-2xl text-xs font-bold transition flex items-center justify-center"
            >
              रीसेट
            </button>
          </div>
        </div>
      </div>

      {/* Table / Submissions List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="py-16 text-center text-xs text-slate-400 font-bold">
            खबरों की सूची लोड हो रही है...
          </div>
        ) : paginatedList.length === 0 ? (
          <div className="py-16 text-center space-y-3">
            <FileText className="w-12 h-12 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-600">कोई खबर नहीं मिली।</p>
            <p className="text-xs text-slate-400">
              कृपया सर्च अथवा फिल्टर बदलकर पुनः प्रयास करें।
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-black text-slate-500 uppercase tracking-wider">
                  <th className="py-3.5 px-4">खबर / शीर्षक</th>
                  <th className="py-3.5 px-3">स्थान & श्रेणी</th>
                  <th className="py-3.5 px-3">सबमिशन तारीख</th>
                  <th className="py-3.5 px-3">स्थिति (Status)</th>
                  <th className="py-3.5 px-4 text-right">कार्यवाई (Actions)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {paginatedList.map((item, idx) => {
                  const isApproved = item.status === 'APPROVED' || item.status === 'PUBLISHED';
                  const isPending = item.status === 'SUBMITTED' || item.status === 'IN_REVIEW';
                  const isRejected = item.status === 'REJECTED';
                  const isDraft = item.status === 'DRAFT';

                  return (
                    <tr key={item._id || item.id} className="hover:bg-slate-50/80 transition">
                      {/* Image & Title */}
                      <td className="py-3.5 px-4 max-w-sm">
                        <div className="flex items-center gap-3">
                          {item.imageUrl && item.imageUrl.trim() ? (
                            <img
                              src={getNewsImageUrl(item, idx)}
                              alt={item.title}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0 bg-slate-100"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex flex-col items-center justify-center text-slate-400 shrink-0">
                              <FileText className="w-5 h-5 text-slate-400" />
                              <span className="text-[8px] font-extrabold text-slate-400">बिना फोटो</span>
                            </div>
                          )}
                          <div className="min-w-0">
                            <h4 className="font-black text-slate-900 line-clamp-2 font-baloo text-xs leading-snug">
                              {item.title}
                            </h4>
                            {item.summary && (
                              <p className="text-[10px] text-slate-400 line-clamp-1 mt-0.5">
                                {item.summary}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Location & Category */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        <span className="font-bold text-slate-800 block text-xs">
                          📍 {[item.state, item.district, item.place].filter(Boolean).join(' > ') || item.place || ''}
                        </span>
                        <span className="text-[10px] font-semibold text-blue-600 block mt-0.5">
                          {item.isBreaking ? '🔥 ताज़ा और ख़ास' : getCategoryDisplayName(item.category, categoriesList)}
                        </span>
                      </td>

                      {/* Submission Date */}
                      <td className="py-3.5 px-3 whitespace-nowrap text-slate-500 font-semibold text-[11px]">
                        {item.createdAt ? new Date(item.createdAt).toLocaleDateString('hi-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric'
                        }) : 'आज'}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-3 whitespace-nowrap">
                        {isApproved && (
                          <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-black px-2.5 py-1 rounded-full inline-flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>स्वीकृत / लाइव</span>
                          </span>
                        )}
                        {isPending && (
                          <span className="bg-amber-100 text-amber-800 border border-amber-300 text-[10px] font-black px-2.5 py-1 rounded-full inline-flex items-center gap-1">
                            <Clock className="w-3 h-3 text-amber-600" />
                            <span>समीक्षाधीन</span>
                          </span>
                        )}
                        {isRejected && (
                          <span className="bg-rose-100 text-rose-800 border border-rose-300 text-[10px] font-black px-2.5 py-1 rounded-full inline-flex items-center gap-1">
                            <XCircle className="w-3 h-3 text-rose-600" />
                            <span>अस्वीकृत</span>
                          </span>
                        )}
                        {isDraft && (
                          <span className="bg-slate-100 text-slate-700 border border-slate-300 text-[10px] font-black px-2.5 py-1 rounded-full inline-flex items-center gap-1">
                            <FileText className="w-3 h-3 text-slate-500" />
                            <span>ड्राफ्ट</span>
                          </span>
                        )}
                      </td>

                      {/* Action Buttons */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Live Web Link for Published */}
                          {isApproved && item.slug && (
                            <Link
                              to={`/news/${item.slug}`}
                              target="_blank"
                              title="वेबसाइट पर लाइव खबर देखें"
                              className="p-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-lg transition"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </Link>
                          )}

                          {/* Preview Button */}
                          <button
                            onClick={() => setPreviewItem(item)}
                            title="पूर्वावलोकन देखें"
                            className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          {/* Edit Button */}
                          <button
                            onClick={() => onEdit(item)}
                            title="संशोधित करें"
                            className="p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {/* Delete Article Button */}
                          {onDeleteDraft && (
                            <button
                              onClick={() => onDeleteDraft(item._id || item.id || '')}
                              title="डेटाबेस से खबर हटाएं"
                              className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination Bar */}
        {totalPages > 1 && (
          <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs font-semibold text-slate-600">
            <div>
              पेज <span className="font-black text-slate-900">{currentPage}</span> / {totalPages} (कुल {filteredList.length} खबरें)
            </div>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => handlePageChange(currentPage - 1)}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>पिछला</span>
              </button>

              <button
                disabled={currentPage === totalPages}
                onClick={() => handlePageChange(currentPage + 1)}
                className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed transition flex items-center gap-1"
              >
                <span>अगला</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewItem && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white max-w-2xl w-full rounded-3xl p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto relative animate-in fade-in zoom-in-95 duration-200">
            <button
              onClick={() => setPreviewItem(null)}
              className="absolute top-4 right-4 p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-full transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="space-y-2 pr-8">
              <span className="text-xs font-black text-blue-600 uppercase tracking-widest">
                📍 {previewItem.place || 'वाराणसी'} • {getCategoryDisplayName(previewItem.category, categoriesList)}
              </span>
              <h3 className="text-xl font-black text-slate-900 font-baloo leading-tight">
                {previewItem.title}
              </h3>
              <p className="text-xs text-slate-400 font-medium">
                सबमिट तिथि: {previewItem.createdAt ? new Date(previewItem.createdAt).toLocaleString('hi-IN') : 'आज'}
              </p>
            </div>

            <img
              src={getNewsImageUrl(previewItem, 0)}
              alt={previewItem.title}
              className="w-full h-64 object-cover rounded-2xl border border-slate-200"
            />

            {previewItem.summary && (
              <div className="p-3 bg-blue-50 border-l-4 border-blue-600 text-xs font-semibold text-blue-900 rounded-r-xl">
                {previewItem.summary}
              </div>
            )}

            <div className="text-xs text-slate-700 leading-relaxed font-normal whitespace-pre-wrap pt-2">
              {previewItem.content || 'सामग्री विवरण उपलब्ध नहीं है।'}
            </div>

            {previewItem.rejectionReason && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 font-semibold space-y-1">
                <span className="font-black text-rose-900 block">अस्वीकृति कारण (Rejection Reason):</span>
                <p>{previewItem.rejectionReason}</p>
              </div>
            )}

            <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
              {previewItem.slug && (
                <Link
                  to={`/news/${previewItem.slug}`}
                  target="_blank"
                  className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>मुख्य वेबसाइट पेज पर देखें</span>
                </Link>
              )}
              <button
                onClick={() => setPreviewItem(null)}
                className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-black px-5 py-2.5 rounded-full transition ml-auto"
              >
                बंद करें
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
