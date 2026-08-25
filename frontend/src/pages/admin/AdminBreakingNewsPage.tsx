import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { breakingNewsApi } from '../../api/breakingNews.api';
import { adminApi } from '../../api/admin.api';
import { categoryApi } from '../../api/category.api';
import { locationApi } from '../../api/location.api';
import { BreakingNewsItem } from '../../types';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { formatHindiDate } from '../../utils/dateFormatter';
import { 
  Zap, 
  Plus, 
  Trash2, 
  XCircle, 
  X, 
  Edit3, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Image as ImageIcon, 
  MapPin, 
  AlertTriangle,
  Palette,
  Send,
  Save
} from 'lucide-react';
import { PermissionGuard } from '../../components/common/PermissionGuard';
import { SystemPermissions } from '../../types';

export const AdminBreakingNewsPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedThemeFilter, setSelectedThemeFilter] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc' | 'priority'>('desc');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Create Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [place, setPlace] = useState('वाराणसी');
  const [category, setCategory] = useState('');
  const [theme, setTheme] = useState<'red' | 'orange' | 'dark' | 'light'>('red');
  const [linkUrl, setLinkUrl] = useState('');
  const [priority, setPriority] = useState(1);

  // Edit Modal State
  const [editingItem, setEditingItem] = useState<BreakingNewsItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editState, setEditState] = useState('');
  const [editDistrict, setEditDistrict] = useState('');
  const [editPlace, setEditPlace] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editTheme, setEditTheme] = useState<'red' | 'orange' | 'dark' | 'light'>('red');
  const [editLinkUrl, setEditLinkUrl] = useState('');
  const [editPriority, setEditPriority] = useState(1);

  // Delete Confirmation State
  const [deletingItem, setDeletingItem] = useState<BreakingNewsItem | null>(null);

  // Fetch Breaking News List
  const { data: breakingResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['adminBreakingNewsList'],
    queryFn: () => breakingNewsApi.getBreakingNews(),
    staleTime: 1000 * 30,
  });

  // Fetch Categories for dropdown
  const { data: categoryData } = useQuery({
    queryKey: ['dbCategoriesBreakingNews'],
    queryFn: () => categoryApi.getCategories(),
  });
  const categories = useMemo(() => categoryData?.data || [], [categoryData?.data]);

  // Fetch States & Districts for location dropdowns
  const { data: statesResponse } = useQuery({
    queryKey: ['dbStatesBreaking'],
    queryFn: () => locationApi.getStates(),
  });
  const statesList = useMemo(() => statesResponse?.data || [], [statesResponse?.data]);

  const { data: districtsResponse } = useQuery({
    queryKey: ['dbDistrictsBreaking', selectedState],
    queryFn: () => locationApi.getDistricts(selectedState ? { stateId: selectedState } : undefined),
  });
  const districtsList = useMemo(() => districtsResponse?.data || [], [districtsResponse?.data]);

  const rawBreakingList: BreakingNewsItem[] = useMemo(() => breakingResponse?.data || [], [breakingResponse?.data]);

  const invalidateBreaking = () => {
    queryClient.invalidateQueries({ queryKey: ['adminBreakingNewsList'] });
    queryClient.invalidateQueries({ queryKey: ['breakingNews'] });
  };

  // Create Mutation
  const createMutation = useMutation({
    mutationFn: (payload: any) => adminApi.createBreakingNews(payload),
    onSuccess: (_, variables: any) => {
      invalidateBreaking();
      if (variables.isActive) {
        toast.success('🚀 ब्रेकिंग न्यूज़ सफलता पूर्वक लाइव पब्लिश हो गई!');
      } else {
        toast.success('💾 ब्रेकिंग न्यूज़ ड्राफ़्ट सहेज लिया गया!');
      }
      setIsCreateModalOpen(false);
      setTitle('');
      setDescription('');
      setImageUrl('');
      setLinkUrl('');
    },
    onError: (err: any) => {
      toast.error(err.message || 'ब्रेकिंग न्यूज़ सहेजने में त्रुटि आई।');
    }
  });

  // Edit Mutation
  const editMutation = useMutation({
    mutationFn: (payload: any) => adminApi.updateBreakingNews(payload),
    onSuccess: () => {
      invalidateBreaking();
      toast.success('ब्रेकिंग न्यूज़ विवरण अद्यतन सहेजे गए!');
      setEditingItem(null);
    },
    onError: (err: any) => {
      toast.error(err.message || 'अद्यतन विफल।');
    }
  });

  // Toggle Status / Publish Mutation
  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adminApi.updateBreakingNewsStatus(id, isActive),
    onSuccess: (_, variables) => {
      invalidateBreaking();
      if (variables.isActive) {
        toast.success('🚀 ब्रेकिंग अलर्ट लाइव पब्लिश कर दिया गया!');
      } else {
        toast.success('ब्रेकिंग अलर्ट को ड्राफ़्ट में बदला गया!');
      }
    },
    onError: (err: any) => {
      toast.error(err.message || 'स्थिति बदलने में त्रुटि।');
    }
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteBreakingNews(id),
    onSuccess: () => {
      invalidateBreaking();
      toast.error('ब्रेकिंग अलर्ट हटा दिया गया!');
      setDeletingItem(null);
    },
    onError: (err: any) => {
      toast.error(err.message || 'हटाने में त्रुटि आई।');
    }
  });

  // Filtered & Sorted List (Default sorted DESCENDING by created date)
  const filteredList = useMemo(() => {
    return rawBreakingList
      .filter((item) => {
        if (selectedThemeFilter && item.theme !== selectedThemeFilter) return false;

        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          const matchTitle = (item.title || '').toLowerCase().includes(term);
          const matchPlace = (item.place || item.district || item.state || '').toLowerCase().includes(term);
          const matchDesc = (item.description || '').toLowerCase().includes(term);
          if (!matchTitle && !matchPlace && !matchDesc) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'priority') {
          return (b.priority || 1) - (a.priority || 1);
        } else if (sortOrder === 'asc') {
          return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
        } else {
          // DEFAULT: Descending order (Newest First on top)
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        }
      });
  }, [rawBreakingList, selectedThemeFilter, searchTerm, sortOrder]);

  // Paginated Items
  const totalPages = Math.ceil(filteredList.length / itemsPerPage) || 1;
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredList.slice(start, start + itemsPerPage);
  }, [filteredList, currentPage, itemsPerPage]);

  // Open Edit Modal & Pre-populate all fields
  const handleOpenEdit = (item: BreakingNewsItem) => {
    setEditingItem(item);
    setEditTitle(item.title || (item as any).headline || '');
    setEditDescription(item.description || (item as any).shortText || '');
    setEditImageUrl(item.imageUrl || (item as any).image || '');
    setEditState(item.state || '');
    setEditDistrict(item.district || '');
    setEditPlace(item.place || item.district || item.state || 'वाराणसी');
    const catId = typeof item.category === 'object' && item.category
      ? (item.category as any)._id || (item.category as any).id
      : item.category || '';
    setEditCategory(catId);
    setEditTheme((item.theme as any) || 'red');
    setEditLinkUrl(item.linkUrl || item.link || '');
    setEditPriority(item.priority || 1);
  };

  // Submit Create Form (Draft vs Live Publish)
  const handleCreateSubmit = (publishLive: boolean) => {
    if (!title.trim()) {
      toast.error('कृपया ब्रेकिंग न्यूज़ शीर्षक दर्ज करें!');
      return;
    }
    const now = new Date();
    const expiry = new Date(Date.now() + 86400000 * 30); // 30 days expiry

    createMutation.mutate({
      headline: title,
      title,
      shortText: description || title,
      description: description || title,
      imageUrl,
      state: selectedState,
      district: selectedDistrict,
      place,
      category,
      theme,
      linkUrl: linkUrl || undefined,
      priority,
      startsAt: now.toISOString(),
      expiresAt: expiry.toISOString(),
      status: publishLive ? 'ACTIVE' : 'INACTIVE',
      isActive: publishLive,
    });
  };

  if (isLoading) return <PageLoader message="ब्रेकिंग न्यूज़ लोड हो रही है..." />;
  if (isError) return <ErrorState title="ब्रेकिंग न्यूज़ लोड नहीं हो सकी" onRetry={refetch} />;

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title="ब्रेकिंग न्यूज़ प्रबंधन - Jan Samvad Admin" />

      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-red-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-black text-amber-400 uppercase tracking-widest mb-1">
            <Zap className="w-4 h-4 text-amber-400 fill-amber-400 animate-pulse" />
            तत्काल अलर्ट प्रबंधन (Breaking News Hub)
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white font-baloo">
            ब्रेकिंग न्यूज़ (Draft & 1-Click Live Publish)
          </h1>
          <p className="text-xs text-slate-300 font-medium mt-1">
            ड्राफ़्ट सहेजें, पूर्वावलोकन करें और 1-क्लिक में लाइव साइट टिक्कर पर पब्लिश करें।
          </p>
        </div>

        <PermissionGuard permission={SystemPermissions.NEWS_CREATE}>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-black text-xs px-5 py-3 rounded-2xl shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>+ नया ब्रेकिंग अलर्ट बनाएं</span>
          </button>
        </PermissionGuard>
      </div>

      {/* Controls & Filter Toolbar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Live Search Input */}
          <div className="relative sm:col-span-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="शीर्षक, स्थान या विवरण से खोजें..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-red-500 transition"
            />
          </div>

          {/* Theme Accent Filter */}
          <div>
            <select
              value={selectedThemeFilter}
              onChange={(e) => { setSelectedThemeFilter(e.target.value); setCurrentPage(1); }}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-red-500 transition"
            >
              <option value="">-- समस्त थीम्स (All Theme Accents) --</option>
              <option value="red">🔴 लाल (Red Theme)</option>
              <option value="orange">🟠 नारंगी (Orange Theme)</option>
              <option value="dark">⬛ डार्क स्लेट (Dark Slate)</option>
              <option value="light">⚪ लाइट (Light White)</option>
            </select>
          </div>

          {/* Sort Order Selector (DEFAULT: Descending / Newest First) */}
          <div>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-red-500 transition"
            >
              <option value="desc">नवीनतम पब्लिश (Newest First - Default)</option>
              <option value="asc">पुराना अलर्ट (Oldest First)</option>
              <option value="priority">उच्च प्राथमिकता (Priority)</option>
            </select>
          </div>
        </div>

        {/* Breaking News Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-100">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-900 text-white font-black uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3.5">ब्रेकिंग हेडलाइन (Headline & Media)</th>
                <th className="p-3.5 min-w-[200px]">विवरण (Description)</th>
                <th className="p-3.5">स्थान (Location)</th>
                <th className="p-3.5">थीम / स्टाइल</th>
                <th className="p-3.5">पब्लिश स्थिति (Status)</th>
                <th className="p-3.5">प्राथमिकता</th>
                <th className="p-3.5">तारीख</th>
                <th className="p-3.5 text-right min-w-[220px]">कार्रवाई (Publish & Actions)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {paginatedList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-bold">
                    कोई ब्रेकिंग न्यूज़ उपलब्ध नहीं है।
                  </td>
                </tr>
              ) : (
                paginatedList.map((item: BreakingNewsItem) => {
                  const id = item.id || item._id!;
                  const itemTheme = item.theme || 'red';

                  return (
                    <tr key={id} className="hover:bg-slate-50/80 transition">
                      {/* Title & Thumbnail */}
                      <td className="p-3.5 font-bold text-slate-900 max-w-xs">
                        <div className="flex items-center gap-3">
                          {(item.imageUrl || (item as any).image) ? (
                            <img
                              src={item.imageUrl || (item as any).image}
                              alt={item.title || (item as any).headline}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                              <Zap className="w-5 h-5 text-amber-500" />
                            </div>
                          )}
                          <span className="font-extrabold text-slate-900 font-baloo leading-snug line-clamp-2">
                            {item.title || (item as any).headline || 'ब्रेकिंग न्यूज़'}
                          </span>
                        </div>
                      </td>

                      {/* Description Column */}
                      <td className="p-3.5 text-slate-600 font-medium max-w-xs">
                        {(item.description || (item as any).shortText) ? (
                          <div className="line-clamp-2 leading-relaxed bg-slate-50 p-2 rounded-xl border border-slate-200 text-[11px]">
                            {item.description || (item as any).shortText}
                          </div>
                        ) : (
                          <span className="text-slate-400 italic text-[11px]">कोई विवरण नहीं दर्ज</span>
                        )}
                      </td>

                      {/* Location Badge */}
                      <td className="p-3.5">
                        <span className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded-lg text-[10px] font-black inline-flex items-center gap-1 border border-amber-200">
                          <MapPin className="w-3 h-3 text-amber-700" />
                          {item.place || item.district || item.state || 'उत्तर प्रदेश'}
                        </span>
                      </td>

                      {/* Theme Accent Badge */}
                      <td className="p-3.5">
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase inline-flex items-center gap-1 border ${
                          itemTheme === 'orange' ? 'bg-orange-100 text-orange-800 border-orange-200' :
                          itemTheme === 'dark' ? 'bg-slate-900 text-amber-400 border-slate-700' :
                          itemTheme === 'light' ? 'bg-slate-100 text-slate-800 border-slate-200' :
                          'bg-rose-100 text-rose-800 border-rose-200'
                        }`}>
                          <Palette className="w-3 h-3" />
                          {itemTheme}
                        </span>
                      </td>

                      {/* Active Status */}
                      <td className="p-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          item.isActive ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' : 'bg-amber-100 text-amber-900 border border-amber-200'
                        }`}>
                          {item.isActive ? '🚀 लाइव (Live Ticker)' : '💾 ड्राफ़्ट (Unpublished)'}
                        </span>
                      </td>

                      {/* Priority */}
                      <td className="p-3.5 font-bold text-center">{item.priority || 1}</td>

                      {/* Date */}
                      <td className="p-3.5 text-slate-500 font-medium">{formatHindiDate(item.createdAt)}</td>

                      {/* Action Buttons with 1-Click Live Publish */}
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <PermissionGuard permission={SystemPermissions.NEWS_UPDATE}>
                            {/* 1-Click Publish Button for Drafts */}
                            {!item.isActive ? (
                              <button
                                onClick={() => toggleStatusMutation.mutate({ id, isActive: true })}
                                className="px-2.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow-sm transition flex items-center gap-1"
                                title="लाइव पब्लिश करें"
                              >
                                <Send className="w-3.5 h-3.5" />
                                <span>पब्लिश करें</span>
                              </button>
                            ) : (
                              <button
                                onClick={() => toggleStatusMutation.mutate({ id, isActive: false })}
                                className="px-2.5 py-1.5 bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-200 rounded-xl text-xs font-bold transition flex items-center gap-1"
                                title="ड्राफ़्ट में बदलें"
                              >
                                <XCircle className="w-3.5 h-3.5 text-amber-700" />
                                <span>ड्राफ़्ट</span>
                              </button>
                            )}

                            {/* Edit Button */}
                            <button
                              onClick={() => handleOpenEdit(item)}
                              className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-xl text-xs font-black transition flex items-center gap-1 shadow-2xs"
                              title="संशोधित करें (Edit)"
                            >
                              <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                              <span className="hidden sm:inline">संशोधन</span>
                            </button>
                          </PermissionGuard>

                          <PermissionGuard permission={SystemPermissions.NEWS_DELETE}>
                            <button
                              onClick={() => setDeletingItem(item)}
                              className="p-1.5 text-rose-600 hover:bg-rose-50 border border-rose-100 rounded-xl transition"
                              title="हटाएं"
                            >
                              <Trash2 className="w-4 h-4 text-rose-500" />
                            </button>
                          </PermissionGuard>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold text-slate-600">
            <span>
              पृष्ठ {currentPage} का {totalPages} (कुल {filteredList.length} ब्रेकिंग खबरें)
            </span>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl transition flex items-center gap-1 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>पिछला (Prev)</span>
              </button>

              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl transition flex items-center gap-1 disabled:opacity-40"
              >
                <span>अगला (Next)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CREATE BREAKING NEWS MODAL (With Save Draft & Live Publish Options) */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
            <div className="p-5 bg-gradient-to-r from-slate-900 to-red-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-400 fill-amber-400" />
                <h3 className="text-base font-black font-baloo">नया ब्रेकिंग न्यूज़ अलर्ट बनाएं</h3>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="p-1.5 text-slate-300 hover:text-white rounded-xl">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs font-bold overflow-y-auto flex-1">
              <div>
                <label className="block text-slate-700 font-extrabold mb-1">ब्रेकिंग न्यूज़ शीर्षक (Title) *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="ताज़ा बड़ी खबर का शीर्षक दर्ज करें..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500 transition"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">विस्तृत विवरण (Description / Summary)</label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="ब्रेकिंग खबर का संक्षिप्त विस्तृत विवरण..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-red-500 transition"
                />
              </div>

              {/* Media URL Box */}
              <div>
                <label className="block text-slate-700 font-extrabold mb-1 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-blue-600" />
                  <span>फोटो / थंबनेल लिंक (Image URL)</span>
                </label>
                <input
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/photo..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-red-500 transition"
                />

                {imageUrl && (
                  <div className="mt-2 w-full h-24 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                    <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              {/* Location Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">राज्य (State)</label>
                  <select
                    value={selectedState}
                    onChange={(e) => setSelectedState(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  >
                    <option value="">-- राज्य चुनें --</option>
                    {statesList.map((st: any) => (
                      <option key={st._id || st.id} value={st._id || st.id}>
                        {st.nameHindi || st.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">ज़िला (District)</label>
                  <select
                    value={selectedDistrict}
                    onChange={(e) => setSelectedDistrict(e.target.value)}
                    className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  >
                    <option value="">-- ज़िला चुनें --</option>
                    {districtsList.map((d: any) => (
                      <option key={d._id || d.id} value={d._id || d.id}>
                        {d.nameHindi || d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">स्थान / तहसील (Place)</label>
                  <input
                    type="text"
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                    placeholder="जैसे: वाराणसी"
                    className="w-full p-2 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              {/* Category & Theme Accent Row */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">श्रेणी (Category)</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  >
                    <option value="">-- श्रेणी चुनें --</option>
                    {categories.map((c: any) => (
                      <option key={c._id || c.id} value={c._id || c.id}>
                        {c.nameHindi || c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">थीम स्टाइल (Theme Accent)</label>
                  <select
                    value={theme}
                    onChange={(e) => setTheme(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  >
                    <option value="red">🔴 लाल (Red Theme)</option>
                    <option value="orange">🟠 नारंगी (Orange Theme)</option>
                    <option value="dark">⬛ डार्क स्लेट (Dark Slate)</option>
                    <option value="light">⚪ लाइट (Light White)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">प्राथमिकता (1-10)</label>
                  <input
                    type="number"
                    value={priority}
                    onChange={(e) => setPriority(parseInt(e.target.value, 10))}
                    min={1}
                    max={10}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">लिंक यूआरएल (Optional Link URL)</label>
                <input
                  type="url"
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                />
              </div>

              {/* Action Buttons: 1. Save Draft, 2. Live Publish */}
              <div className="flex flex-wrap items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition"
                >
                  रद्द करें
                </button>
                <button
                  type="button"
                  disabled={createMutation.isPending}
                  onClick={() => handleCreateSubmit(false)}
                  className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl font-bold transition flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Save className="w-4 h-4 text-slate-600" />
                  <span>ड्राफ़्ट सहेजें (Save Draft)</span>
                </button>
                <button
                  type="button"
                  disabled={createMutation.isPending}
                  onClick={() => handleCreateSubmit(true)}
                  className="px-5 py-2 bg-red-600 hover:bg-red-500 text-white font-black rounded-xl shadow-md transition flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>🚀 लाइव पब्लिश करें (Publish Live)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDIT BREAKING NEWS MODAL */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 flex flex-col max-h-[90vh]">
            <div className="p-5 bg-gradient-to-r from-slate-900 to-red-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-black font-baloo">ब्रेकिंग न्यूज़ अलर्ट संशोधित करें (Edit Breaking News)</h3>
              </div>
              <button onClick={() => setEditingItem(null)} className="p-1.5 text-slate-300 hover:text-white rounded-xl">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const id = editingItem.id || editingItem._id!;
                editMutation.mutate({
                  id,
                  title: editTitle,
                  description: editDescription,
                  imageUrl: editImageUrl,
                  state: editState,
                  district: editDistrict,
                  place: editPlace,
                  category: editCategory,
                  theme: editTheme,
                  linkUrl: editLinkUrl,
                  priority: editPriority,
                  isActive: editingItem.isActive
                });
              }}
              className="p-6 space-y-4 text-xs font-bold overflow-y-auto flex-1"
            >
              <div>
                <label className="block text-slate-700 font-extrabold mb-1">ब्रेकिंग न्यूज़ शीर्षक (Title) *</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">विस्तृत विवरण (Description)</label>
                <textarea
                  rows={3}
                  value={editDescription}
                  onChange={(e) => setEditDescription(e.target.value)}
                  placeholder="खबर का विस्तृत विवरण..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1 flex items-center gap-1">
                  <ImageIcon className="w-4 h-4 text-blue-600" />
                  <span>फोटो / थंबनेल लिंक (Image URL)</span>
                </label>
                <input
                  type="url"
                  value={editImageUrl}
                  onChange={(e) => setEditImageUrl(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900"
                />

                {editImageUrl && (
                  <div className="mt-2 w-full h-24 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                    <img src={editImageUrl} alt="Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">स्थान (Place / Tehsil)</label>
                  <input
                    type="text"
                    value={editPlace}
                    onChange={(e) => setEditPlace(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">थीम स्टाइल (Theme Accent)</label>
                  <select
                    value={editTheme}
                    onChange={(e) => setEditTheme(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  >
                    <option value="red">🔴 लाल (Red Theme)</option>
                    <option value="orange">🟠 नारंगी (Orange Theme)</option>
                    <option value="dark">⬛ डार्क स्लेट (Dark Slate)</option>
                    <option value="light">⚪ लाइट (Light White)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">प्राथमिकता (1-10)</label>
                  <input
                    type="number"
                    value={editPriority}
                    onChange={(e) => setEditPriority(parseInt(e.target.value, 10))}
                    min={1}
                    max={10}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  disabled={editMutation.isPending}
                  className="px-6 py-2 bg-blue-600 text-white font-black rounded-xl hover:bg-blue-500 shadow-md transition disabled:opacity-50"
                >
                  {editMutation.isPending ? 'सहेज रहे हैं...' : 'बदलाव सहेजें (Save Changes)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="p-4 bg-rose-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-sm font-black font-baloo">ब्रेकिंग न्यूज़ हटाने की पुष्टि करें</h3>
              </div>
              <button onClick={() => setDeletingItem(null)} className="p-1 text-white hover:opacity-80">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs font-bold text-slate-800">
              <p className="leading-relaxed">
                क्या आप वाकई ब्रेकिंग अलर्ट <strong>"{deletingItem.title}"</strong> को हटाना चाहते हैं?
              </p>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingItem(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition"
                >
                  रद्द करें
                </button>
                <button
                  type="button"
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate(deletingItem.id || deletingItem._id!)}
                  className="px-5 py-2 bg-rose-600 text-white font-black rounded-xl hover:bg-rose-500 shadow-md transition disabled:opacity-50"
                >
                  {deleteMutation.isPending ? 'हटा रहे हैं...' : 'हाँ, अलर्ट हटाएं'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
