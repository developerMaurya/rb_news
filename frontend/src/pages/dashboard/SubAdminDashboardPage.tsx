import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import { newsApi } from '../../api/news.api';
import { categoryApi } from '../../api/category.api';
import { notificationApi } from '../../api/notification.api';
import { toast } from '../../stores/toastStore';
import { NewsItem } from '../../types';
import { getNewsImageUrl } from '../../utils/imageHelper';
import { 
  Edit3, 
  CheckCircle2, 
  XCircle, 
  Search,
  FileCheck,
  TrendingUp,
  Bell,
  X,
  Sparkles,
  Save,
  CloudSun,
  Flame,
  Send,
  ChevronLeft,
  ChevronRight,
  Bold,
  Italic,
  List,
  Heading,
  Quote,
  Eraser,
  Image as ImageIcon,
  Video as VideoIcon,
  Eye,
  Smartphone,
  Monitor,
  ExternalLink,
  MapPin,
  BarChart3,
  PieChart,
  CheckSquare
} from 'lucide-react';
import { ReporterProfileTab } from '../../components/reporter/ReporterProfileTab';
import { AdminBreakingNewsPage } from '../admin/AdminBreakingNewsPage';
import { AdminEpaperPage } from '../admin/AdminEpaperPage';
import { SupportChatConsole } from '../../components/common/SupportChatConsole';

export const SubAdminDashboardPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'overview';

  const [searchTerm, setSearchTerm] = useState('');
  // Default sort order is DESCENDING (Newest First on top)
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc' | 'title' | 'views'>('desc');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // View Preview Modal State
  const [previewingItem, setPreviewingItem] = useState<NewsItem | null>(null);
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'mobile'>('desktop');

  // Edit Story Modal State
  const [editingItem, setEditingItem] = useState<NewsItem | null>(null);
  const [editHeadline, setEditHeadline] = useState('');
  const [editSubject, setEditSubject] = useState('');
  const [editSummary, setEditSummary] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editSubCategory, setEditSubCategory] = useState('');
  const [editStateText, setEditStateText] = useState('उत्तर प्रदेश (Uttar Pradesh)');
  const [editDistrictText, setEditDistrictText] = useState('');
  const [editTehsilText, setEditTehsilText] = useState('');
  const [editPlace, setEditPlace] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editImageUrl, setEditImageUrl] = useState('');
  const [editVideoUrl, setEditVideoUrl] = useState('');
  const [editIsBreaking, setEditIsBreaking] = useState(false);
  const [editIsFeatured, setEditIsFeatured] = useState(false);
  const [editIsTrending, setEditIsTrending] = useState(false);
  const [editAllowComments, setEditAllowComments] = useState(true);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  // Rejection Modal State
  const [rejectingItem, setRejectingItem] = useState<NewsItem | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isSubmittingReject, setIsSubmittingReject] = useState(false);

  // Fetch All News List for Overview & Submissions
  const { data: newsResponse, isLoading, refetch } = useQuery({
    queryKey: ['subAdminNewsDataAll', activeTab],
    queryFn: () => newsApi.getNews({ 
      status: activeTab === 'approved' ? 'APPROVED' : activeTab === 'rejected' ? 'REJECTED' : activeTab === 'pending' ? 'SUBMITTED' : undefined, 
      limit: 150 
    }),
  });

  const rawNewsList: NewsItem[] = useMemo(() => newsResponse?.data || [], [newsResponse?.data]);

  // Metric Calculation for Overview Tab
  const overviewMetrics = useMemo(() => {
    const total = rawNewsList.length;
    const pending = rawNewsList.filter((item) => item.status === 'SUBMITTED' || item.status === 'IN_REVIEW').length;
    const approved = rawNewsList.filter((item) => item.status === 'APPROVED' || item.status === 'PUBLISHED').length;
    const rejected = rawNewsList.filter((item) => item.status === 'REJECTED').length;
    const seasonal = rawNewsList.filter((item) => item.isBreaking || item.subject?.includes('सीज़नल') || item.subject?.includes('मौसम')).length;
    const totalViews = rawNewsList.reduce((acc, item) => acc + (item.viewCount || (item as any).viewsCount || 0), 0);

    const pendingPct = total > 0 ? Math.round((pending / total) * 100) : 0;
    const approvedPct = total > 0 ? Math.round((approved / total) * 100) : 0;
    const rejectedPct = total > 0 ? Math.round((rejected / total) * 100) : 0;
    const seasonalPct = total > 0 ? Math.round((seasonal / total) * 100) : 0;

    return {
      total,
      pending,
      approved,
      rejected,
      seasonal,
      totalViews,
      pendingPct,
      approvedPct,
      rejectedPct,
      seasonalPct,
    };
  }, [rawNewsList]);

  // Category Distribution Map for Overview
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    rawNewsList.forEach((item) => {
      const catName = typeof item.category === 'object' && item.category
        ? (item.category as any).nameHindi || (item.category as any).name
        : item.category || 'अनकैटेगराइज्ड';
      counts[catName] = (counts[catName] || 0) + 1;
    });
    return counts;
  }, [rawNewsList]);

  // Fetch Categories for filtering & editing
  const { data: categoryData } = useQuery({
    queryKey: ['dbCategoriesSubAdmin'],
    queryFn: () => categoryApi.getCategories(),
  });
  const categories = useMemo(() => categoryData?.data || [], [categoryData?.data]);

  // Fetch Notifications on page load
  const { data: notificationData } = useQuery({
    queryKey: ['subAdminNotificationsList'],
    queryFn: () => notificationApi.getNotifications({ limit: 50 }),
  });
  const notificationsList = useMemo(() => notificationData?.data || [], [notificationData?.data]);

  // Helper to strip HTML tags for preview snippet
  const stripHtml = (html: string) => {
    if (!html) return '';
    return html.replace(/<[^>]*>?/gm, '').trim();
  };

  // Filtered & Sorted News List (Default sorted DESCENDING by created date)
  const filteredNewsList = useMemo(() => {
    return rawNewsList
      .filter((item) => {
        if (activeTab === 'seasonal') {
          // Filter emergency / breaking / seasonal reports
          const isSeasonal = item.isBreaking || item.subject?.includes('सीज़नल') || item.subject?.includes('त्यौहार') || item.subject?.includes('मौसम');
          if (!isSeasonal) return true;
        }

        if (selectedCategoryFilter) {
          const catId = typeof item.category === 'object' && item.category
            ? (item.category as any)._id || (item.category as any).id
            : item.category;
          if (catId !== selectedCategoryFilter) return false;
        }

        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          const matchTitle = item.title?.toLowerCase().includes(term);
          const matchPlace = item.place?.toLowerCase().includes(term);
          const matchAuthor = (item.author as any)?.displayName?.toLowerCase().includes(term);
          const matchContent = stripHtml(item.content || '').toLowerCase().includes(term);
          if (!matchTitle && !matchPlace && !matchAuthor && !matchContent) return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'views') {
          return (b.viewCount || (b as any).viewsCount || 0) - (a.viewCount || (a as any).viewsCount || 0);
        } else if (sortOrder === 'title') {
          return (a.title || '').localeCompare(b.title || '');
        } else if (sortOrder === 'asc') {
          return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
        } else {
          // DEFAULT: Descending order (Newest First on top)
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        }
      });
  }, [rawNewsList, activeTab, selectedCategoryFilter, searchTerm, sortOrder]);

  // Paginated Items
  const totalPages = Math.ceil(filteredNewsList.length / itemsPerPage) || 1;
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredNewsList.slice(start, start + itemsPerPage);
  }, [filteredNewsList, currentPage, itemsPerPage]);

  // Open Edit Modal
  const handleOpenEdit = (item: NewsItem) => {
    setEditingItem(item);
    setEditHeadline(item.title || '');
    setEditSubject(item.subject || '');
    setEditSummary(item.shortDescription || item.summary || '');
    const catId = typeof item.category === 'object' && item.category
      ? (item.category as any)._id || (item.category as any).id
      : item.category || '';
    setEditCategory(catId);
    setEditSubCategory(item.subCategory || '');
    const stName = typeof item.state === 'object' && item.state
      ? (item.state as any).nameHindi || (item.state as any).name
      : item.state || 'उत्तर प्रदेश (Uttar Pradesh)';
    setEditStateText(stName);
    const distName = typeof item.district === 'object' && item.district
      ? (item.district as any).nameHindi || (item.district as any).name
      : item.district || '';
    setEditDistrictText(distName);
    setEditTehsilText((item as any).tehsil || '');
    setEditPlace(item.place || 'वाराणसी');
    setEditAddress((item as any).address || '');
    setEditContent(item.content || '');
    setEditImageUrl(item.imageUrl || (item as any).image || '');
    setEditVideoUrl(item.youtubeVideoUrl || '');
    setEditIsBreaking(!!(item as any).isBreaking);
    setEditIsFeatured(!!(item as any).isFeatured);
    setEditIsTrending(!!(item as any).isTrending);
    setEditAllowComments((item as any).allowComments !== false);
  };

  // Rich Text Formatting Helpers for Textarea
  const applyTextFormat = (formatType: 'bold' | 'italic' | 'heading' | 'list' | 'quote' | 'clean') => {
    if (formatType === 'bold') {
      setEditContent((prev) => prev + ' <b>मुख्य विवरण</b> ');
    } else if (formatType === 'italic') {
      setEditContent((prev) => prev + ' <i>विशेष विवरण</i> ');
    } else if (formatType === 'heading') {
      setEditContent((prev) => prev + '\n\n<h2>मुख्य बिंदु:</h2>\n');
    } else if (formatType === 'list') {
      setEditContent((prev) => prev + '\n• पहला बिंदु\n• दूसरा बिंदु\n');
    } else if (formatType === 'quote') {
      setEditContent((prev) => prev + '\n<blockquote>"विशेष सम्पादकीय टिप्पणी..."</blockquote>\n');
    } else if (formatType === 'clean') {
      setEditContent((prev) => stripHtml(prev));
    }
  };

  // Save Edit Story
  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;

    setIsSavingEdit(true);
    try {
      const payload: any = {
        id: editingItem._id || editingItem.id,
        title: editHeadline,
        titleHindi: editHeadline,
        subject: editSubject,
        shortDescription: editSummary || stripHtml(editContent).substring(0, 160) + '...',
        category: editCategory,
        subCategory: editSubCategory,
        state: editStateText,
        district: editDistrictText,
        tehsil: editTehsilText,
        place: editPlace,
        address: editAddress,
        content: editContent,
        imageUrl: editImageUrl,
        youtubeVideoUrl: editVideoUrl,
        isBreaking: editIsBreaking,
        isFeatured: editIsFeatured,
        isTrending: editIsTrending,
        allowComments: editAllowComments,
      };

      const res = await newsApi.updateNews(payload);
      if (res.success) {
        toast.success('खबर में बदलाव सफलतापूर्वक सहेजे गए!');
        setEditingItem(null);
        refetch();
      }
    } catch (err: any) {
      toast.error(err.message || 'कंटेंट सहेजने में त्रुटि आई।');
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Handle Approve News (Approve & Notify Reporter)
  const handleApprove = async (id: string) => {
    try {
      const res = await newsApi.approveNews(id);
      if (res.success) {
        toast.success('खबर स्वीकृत कर ली गई है! रिपोर्टर को सूचित कर दिया गया है एवं खबर एडमिन पब्लिशिंग क्यू में भेजी गई है।');
        refetch();
      }
    } catch (err: any) {
      toast.error(err.message || 'स्वीकृति में त्रुटि हुई।');
    }
  };

  // Handle Apply For Publish (Send to Admin for Publishing)
  const handleApplyForPublish = async (id: string) => {
    try {
      const res = await newsApi.approveNews(id);
      if (res.success) {
        toast.success('🚀 खबर एडमिन पब्लिशिंग हब में सफलतापूर्वक प्रेषित (Send to Admin) कर दी गई!');
        refetch();
      }
    } catch (err: any) {
      toast.error(err.message || 'एडमिन प्रेषण में त्रुटि आई।');
    }
  };

  // Open Reject Modal
  const handleOpenReject = (item: NewsItem) => {
    setRejectingItem(item);
    setRejectionReason('कंटेंट या श्रेणी में संशोधन आवश्यक है।');
  };

  // Submit Rejection
  const handleSubmitReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingItem) return;

    setIsSubmittingReject(true);
    try {
      const id = rejectingItem._id || rejectingItem.id;
      const res = await newsApi.rejectNews(id, rejectionReason);
      if (res.success) {
        toast.error('खबर अस्वीकृत कर रिपोर्टर को वापस भेज दी गई।');
        setRejectingItem(null);
        refetch();
      }
    } catch (err: any) {
      toast.error(err.message || 'अस्वीकृति विफल।');
    } finally {
      setIsSubmittingReject(false);
    }
  };

  return (
    <div className="space-y-6 font-hindi">
      {/* Top Banner & Editorial Metric Cards */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-900/60 pb-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-black text-amber-400 uppercase tracking-widest mb-1">
              <Sparkles className="w-4 h-4" />
              सब-एडमिन सम्पादकीय पोर्टल (SubAdmin Copy Editor Console)
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-white font-baloo">
              संपादकीय समीक्षा, सीज़नल अलर्ट एवं एडमिन पब्लिश प्रेषण
            </h1>
            <p className="text-xs text-slate-300 font-medium mt-1">
              खबरों का ओवरव्यू ग्राफ देखें, पूर्वावलोकन करें, संशोधित करें और स्वीकृति देकर 'एडमिन पब्लिशिंग हेतु भेजें'।
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3">
            <div className="bg-slate-800/80 border border-slate-700 p-3 rounded-2xl text-center min-w-[100px]">
              <span className="text-[10px] font-bold text-amber-400 uppercase block">कुल खबरें</span>
              <span className="text-xl font-black text-white font-baloo">{rawNewsList.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* OVERVIEW TAB CONTENT */}
      {activeTab === 'overview' ? (
        <div className="space-y-6">
          {/* Metric Stat Cards Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
            {/* Total Submissions */}
            <div 
              onClick={() => setSearchParams({ tab: 'pending' })}
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition cursor-pointer group"
            >
              <div className="flex items-center justify-between text-slate-500 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500">कुल सबमिशन</span>
                <div className="p-2 bg-blue-50 text-blue-600 rounded-xl group-hover:scale-110 transition">
                  <FileCheck className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-900 font-baloo">{overviewMetrics.total}</div>
              <p className="text-[10px] text-slate-400 mt-1 font-medium">समस्त ख़बरें</p>
            </div>

            {/* Pending Review */}
            <div 
              onClick={() => setSearchParams({ tab: 'pending' })}
              className="bg-white p-4 rounded-2xl border border-amber-200 shadow-sm hover:shadow-md transition cursor-pointer group"
            >
              <div className="flex items-center justify-between text-amber-600 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">समीक्षाधीन</span>
                <div className="p-2 bg-amber-50 text-amber-600 rounded-xl group-hover:scale-110 transition">
                  <Edit3 className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-amber-700 font-baloo">{overviewMetrics.pending}</div>
              <p className="text-[10px] text-amber-600/80 mt-1 font-medium">{overviewMetrics.pendingPct}% समीक्षा क्यू</p>
            </div>

            {/* Approved */}
            <div 
              onClick={() => setSearchParams({ tab: 'approved' })}
              className="bg-white p-4 rounded-2xl border border-emerald-200 shadow-sm hover:shadow-md transition cursor-pointer group"
            >
              <div className="flex items-center justify-between text-emerald-600 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">स्वीकृत खबरें</span>
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl group-hover:scale-110 transition">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-emerald-700 font-baloo">{overviewMetrics.approved}</div>
              <p className="text-[10px] text-emerald-600/80 mt-1 font-medium">{overviewMetrics.approvedPct}% स्वीकृति दर</p>
            </div>

            {/* Emergency / Seasonal */}
            <div 
              onClick={() => setSearchParams({ tab: 'seasonal' })}
              className="bg-white p-4 rounded-2xl border border-orange-200 shadow-sm hover:shadow-md transition cursor-pointer group"
            >
              <div className="flex items-center justify-between text-orange-600 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-orange-700">सीज़नल व इमरजेंसी</span>
                <div className="p-2 bg-orange-50 text-orange-600 rounded-xl group-hover:scale-110 transition">
                  <CloudSun className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-orange-700 font-baloo">{overviewMetrics.seasonal}</div>
              <p className="text-[10px] text-orange-600/80 mt-1 font-medium">विशेष बुलेटिन</p>
            </div>

            {/* Rejected */}
            <div 
              onClick={() => setSearchParams({ tab: 'rejected' })}
              className="bg-white p-4 rounded-2xl border border-rose-200 shadow-sm hover:shadow-md transition cursor-pointer group"
            >
              <div className="flex items-center justify-between text-rose-600 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-rose-700">अस्वीकृत</span>
                <div className="p-2 bg-rose-50 text-rose-600 rounded-xl group-hover:scale-110 transition">
                  <XCircle className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-rose-700 font-baloo">{overviewMetrics.rejected}</div>
              <p className="text-[10px] text-rose-600/80 mt-1 font-medium">संशोधन अपेक्षित</p>
            </div>

            {/* Total Reader Views */}
            <div className="bg-white p-4 rounded-2xl border border-indigo-200 shadow-sm hover:shadow-md transition">
              <div className="flex items-center justify-between text-indigo-600 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-700">लाइव पाठकों की संख्या</span>
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Eye className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-indigo-700 font-baloo">{overviewMetrics.totalViews.toLocaleString('hi-IN')}</div>
              <p className="text-[10px] text-indigo-600/80 mt-1 font-medium">लाइव रीडर व्यूज़</p>
            </div>
          </div>

          {/* Editorial Progress Meters & Guidelines Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Status Breakdown Meters */}
            <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-amber-600" />
                  <h3 className="text-base font-black text-slate-900 font-baloo">
                    सम्पादकीय समीक्षा स्थिति ग्राफ (Status Meters & Distribution)
                  </h3>
                </div>
                <span className="text-xs text-slate-500 font-semibold bg-slate-100 px-3 py-1 rounded-full">
                  कुल {overviewMetrics.total} खबरें
                </span>
              </div>

              <div className="space-y-4 pt-1">
                {/* Approved Meter */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
                      स्वीकृत खबरें (Approved)
                    </span>
                    <span>{overviewMetrics.approved} ({overviewMetrics.approvedPct}%)</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                      style={{ width: `${overviewMetrics.approvedPct}%` }}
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
                    <span>{overviewMetrics.pending} ({overviewMetrics.pendingPct}%)</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full transition-all duration-500"
                      style={{ width: `${overviewMetrics.pendingPct}%` }}
                    ></div>
                  </div>
                </div>

                {/* Seasonal Meter */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-orange-500"></span>
                      सीज़नल व इमरजेंसी (Seasonal / Breaking)
                    </span>
                    <span>{overviewMetrics.seasonal} ({overviewMetrics.seasonalPct}%)</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-orange-500 to-amber-500 rounded-full transition-all duration-500"
                      style={{ width: `${overviewMetrics.seasonalPct}%` }}
                    ></div>
                  </div>
                </div>

                {/* Rejected Meter */}
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold text-slate-700">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
                      अस्वीकृत (Rejected)
                    </span>
                    <span>{overviewMetrics.rejected} ({overviewMetrics.rejectedPct}%)</span>
                  </div>
                  <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-rose-500 to-red-400 rounded-full transition-all duration-500"
                      style={{ width: `${overviewMetrics.rejectedPct}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Category Distribution Breakdown Card */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <PieChart className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-black text-slate-900 font-baloo">
                  श्रेणीवार ग्राफ (Category Graph)
                </h3>
              </div>

              <div className="space-y-3">
                {Object.keys(categoryCounts).length === 0 ? (
                  <div className="py-8 text-center text-xs text-slate-400 font-bold">
                    श्रेणी डेटा उपलब्ध नहीं है।
                  </div>
                ) : (
                  Object.entries(categoryCounts).slice(0, 6).map(([catName, count]) => {
                    const pct = overviewMetrics.total > 0 ? Math.round((count / overviewMetrics.total) * 100) : 0;
                    return (
                      <div key={catName} className="space-y-1">
                        <div className="flex justify-between text-xs font-bold text-slate-700">
                          <span>{catName}</span>
                          <span>{count} खबरें ({pct}%)</span>
                        </div>
                        <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-amber-600 rounded-full"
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

          {/* Recent Submissions Quick Action Table */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 font-baloo">
                हाल की सबमिट खबरें (Recent Activity Timeline - Descending)
              </h3>
              <button
                onClick={() => setSearchParams({ tab: 'pending' })}
                className="text-xs font-bold text-amber-600 hover:text-amber-700 hover:underline"
              >
                समीक्षाधीन क्यू देखें ({overviewMetrics.pending}) →
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {rawNewsList.slice(0, 6).map((item) => {
                const isApproved = item.status === 'APPROVED' || item.status === 'PUBLISHED';
                const isPending = item.status === 'SUBMITTED' || item.status === 'IN_REVIEW';
                const isRejected = item.status === 'REJECTED';

                return (
                  <div key={item._id || item.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0 flex-1 space-y-1">
                      <span className="text-[10px] font-black text-blue-600 uppercase tracking-wide">
                        📍 {item.place || 'वाराणसी'} • {(item.category as any)?.nameHindi || (item.category as any)?.name || 'समाचार'}
                      </span>
                      <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 line-clamp-1 font-baloo">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-slate-400 font-medium">
                        तारीख: {item.createdAt ? new Date(item.createdAt).toLocaleDateString('hi-IN') : 'हाल ही में'}
                      </p>
                    </div>

                    <div className="shrink-0 flex items-center gap-2">
                      <button
                        onClick={() => setPreviewingItem(item)}
                        className="bg-indigo-50 text-indigo-700 px-3 py-1 rounded-xl text-xs font-black hover:bg-indigo-100 transition"
                      >
                        पूर्वावलोकन
                      </button>

                      {isApproved && (
                        <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2.5 py-1 rounded-full">
                          स्वीकृत
                        </span>
                      )}
                      {isPending && (
                        <span className="bg-amber-100 text-amber-800 text-[10px] font-black px-2.5 py-1 rounded-full">
                          समीक्षाधीन
                        </span>
                      )}
                      {isRejected && (
                        <span className="bg-rose-100 text-rose-800 text-[10px] font-black px-2.5 py-1 rounded-full">
                          अस्वीकृत
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : activeTab === 'profile' ? (
        <ReporterProfileTab />
      ) : activeTab === 'support' ? (
        <SupportChatConsole currentRole="SUB_ADMIN" />
      ) : activeTab === 'notifications' ? (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Bell className="w-5 h-5 text-amber-600" />
            <h3 className="text-base font-black text-slate-900 font-baloo">
              सब-एडमिन नोटिफिकेशन सेंटर (SubAdmin Notifications Hub)
            </h3>
          </div>

          <div className="divide-y divide-slate-100">
            {notificationsList.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400 font-bold">
                कोई नया नोटिफिकेशन नहीं है।
              </div>
            ) : (
              notificationsList.map((item: any) => (
                <div key={item._id || item.id} className="py-3 flex items-start gap-3">
                  <div className="p-2 bg-amber-50 text-amber-600 rounded-xl shrink-0 mt-0.5">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-extrabold text-slate-900 font-baloo">{item.title}</h4>
                    <p className="text-xs text-slate-500">{item.message || item.body}</p>
                    <span className="text-[10px] text-slate-400">{new Date(item.createdAt).toLocaleString('hi-IN')}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : activeTab === 'analytics' ? (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <TrendingUp className="w-5 h-5 text-amber-600" />
            <h3 className="text-base font-black text-slate-900 font-baloo">
              मास्टर सम्पादकीय एनालिटिक्स एवं रिपोर्टर स्वीकृति रिकॉर्ड
            </h3>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            यहाँ आप देख सकते हैं कि इस माह कितनी खबरें संशोधित की गईं और एडमिन पब्लिशिंग हेतु भेजी गईं।
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200">
              <span className="text-xs font-bold text-amber-800 uppercase block">समीक्षाधीन खबरें</span>
              <span className="text-2xl font-black text-amber-900 font-baloo">{rawNewsList.length}</span>
            </div>
            <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200">
              <span className="text-xs font-bold text-emerald-800 uppercase block">औसत समीक्षा समय</span>
              <span className="text-2xl font-black text-emerald-900 font-baloo">12 मिनट</span>
            </div>
            <div className="p-4 bg-blue-50 rounded-2xl border border-blue-200">
              <span className="text-xs font-bold text-blue-800 uppercase block">स्वीकृति सफलता दर</span>
              <span className="text-2xl font-black text-blue-900 font-baloo">96%</span>
            </div>
          </div>
        </div>
      ) : (activeTab === 'breaking' || activeTab === 'breaking-news') ? (
        <AdminBreakingNewsPage />
      ) : (
        /* MAIN SUBMISSIONS QUEUE / SEASONAL TAB */
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
          {/* Header & Status Selector */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3">
            <h2 className="text-base font-black text-slate-900 font-baloo flex items-center gap-2">
              {activeTab === 'seasonal' ? (
                <>
                  <CloudSun className="w-5 h-5 text-orange-600" />
                  <span>इमरजेंसी व सीज़नल समाचार (Emergency & Seasonal News)</span>
                </>
              ) : (
                <>
                  <FileCheck className="w-5 h-5 text-amber-600" />
                  <span>
                    {activeTab === 'pending'
                      ? 'समीक्षाधीन खबरें (Pending Review Queue)'
                      : activeTab === 'approved'
                      ? 'स्वीकृत व पब्लिश हेतु तैयार (Approved Articles)'
                      : 'अस्वीकृत खबरें (Rejected List)'}
                  </span>
                </>
              )}
              <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                {filteredNewsList.length} खबरें
              </span>
            </h2>

            {/* Sub-Tab Filter Switcher */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl text-xs font-bold">
              <button
                onClick={() => { setSearchParams({ tab: 'pending' }); setCurrentPage(1); }}
                className={`px-3.5 py-1.5 rounded-xl transition ${
                  activeTab === 'pending' ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                समीक्षाधीन (Pending)
              </button>
              <button
                onClick={() => { setSearchParams({ tab: 'seasonal' }); setCurrentPage(1); }}
                className={`px-3.5 py-1.5 rounded-xl transition ${
                  activeTab === 'seasonal' ? 'bg-orange-500 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                इमरजेंसी / सीज़नल
              </button>
              <button
                onClick={() => { setSearchParams({ tab: 'approved' }); setCurrentPage(1); }}
                className={`px-3.5 py-1.5 rounded-xl transition ${
                  activeTab === 'approved' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                स्वीकृत (Approved)
              </button>
              <button
                onClick={() => { setSearchParams({ tab: 'rejected' }); setCurrentPage(1); }}
                className={`px-3.5 py-1.5 rounded-xl transition ${
                  activeTab === 'rejected' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                अस्वीकृत (Rejected)
              </button>
            </div>
          </div>

          {/* Search & Sort Controls Toolbar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Live Search Input */}
            <div className="relative sm:col-span-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="शीर्षक, स्थान या रिपोर्टर नाम से खोजें..."
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500 transition"
              />
            </div>

            {/* Category Filter */}
            <div>
              <select
                value={selectedCategoryFilter}
                onChange={(e) => { setSelectedCategoryFilter(e.target.value); setCurrentPage(1); }}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500 transition"
              >
                <option value="">-- समस्त श्रेणियां (All Categories) --</option>
                {categories.map((c: any) => (
                  <option key={c._id || c.id} value={c._id || c.id}>
                    {c.nameHindi || c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort Order Selector (DEFAULT: Descending / Newest First) */}
            <div>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-amber-500 transition"
              >
                <option value="desc">नवीनतम पब्लिश (Newest First - Default)</option>
                <option value="asc">पुराना पब्लिश (Oldest First)</option>
                <option value="title">शीर्षक अ-ज़ (Title A-Z)</option>
                <option value="views">सर्वाधिक व्यूज़ (Most Viewed)</option>
              </select>
            </div>
          </div>

          {/* Submissions List View */}
          {isLoading ? (
            <div className="py-12 text-center text-xs text-slate-400 font-bold">
              डेटा लोड हो रहा है...
            </div>
          ) : paginatedList.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-400 font-bold space-y-2">
              <FileCheck className="w-10 h-10 text-slate-300 mx-auto" />
              <p>इस श्रेणी या फ़िल्टर में कोई खबर उपलब्ध नहीं है।</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {paginatedList.map((item) => {
                const authorName = (item.author as any)?.displayName || (item.author as any)?.firstName || 'रिपोर्टर';
                const catName = typeof item.category === 'object' && item.category
                  ? (item.category as any).nameHindi || (item.category as any).name
                  : item.category || 'समाचार';
                const cleanSnippet = stripHtml(item.shortDescription || item.summary || item.content || '');

                return (
                  <div
                    key={item._id || item.id}
                    className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/80 px-3 rounded-2xl transition"
                  >
                    {/* News Meta & Clean Summary */}
                    <div className="flex items-start gap-4 min-w-0 flex-1">
                      <img
                        src={getNewsImageUrl(item, 0)}
                        alt={item.title}
                        className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shrink-0 mt-1"
                      />

                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-[10px] font-black">
                          <span className="bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full border border-amber-200">
                            📍 {item.place || 'वाराणसी'}
                          </span>
                          <span className="text-blue-600 uppercase font-black">
                            • {catName}
                          </span>
                          {item.youtubeVideoUrl && (
                            <span className="bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full flex items-center gap-1 font-bold">
                              <VideoIcon className="w-3 h-3 text-rose-600" />
                              वीडियो समाचार
                            </span>
                          )}
                          {item.isBreaking && (
                            <span className="bg-rose-600 text-white px-2 py-0.5 rounded-full flex items-center gap-1 font-extrabold animate-pulse">
                              <Flame className="w-3 h-3" />
                              इमरजेंसी / ब्रेकिंग
                            </span>
                          )}
                          {item.subCategory && (
                            <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">
                              {item.subCategory}
                            </span>
                          )}
                          <span className="text-slate-400 font-medium">
                            • लेखक: <strong className="text-slate-700">{authorName}</strong>
                          </span>
                          <span className="text-slate-400 font-medium">
                            • {item.createdAt ? new Date(item.createdAt).toLocaleDateString('hi-IN') : 'हाल ही में'}
                          </span>
                        </div>

                        <h3 className="text-sm font-extrabold text-slate-900 font-baloo leading-snug line-clamp-1">
                          {item.title}
                        </h3>

                        {/* Clean Snippet (HTML tags stripped!) */}
                        <p className="text-xs text-slate-600 font-medium line-clamp-2 leading-relaxed">
                          {cleanSnippet}
                        </p>
                      </div>
                    </div>

                    {/* SubAdmin Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2 shrink-0 self-start md:self-center">
                      {/* View Preview Button */}
                      <button
                        onClick={() => setPreviewingItem(item)}
                        className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-black text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 border border-indigo-200"
                        title="पूर्वावलोकन देखें"
                      >
                        <Eye className="w-3.5 h-3.5 text-indigo-600" />
                        <span>पूर्वावलोकन (View)</span>
                      </button>

                      {/* Edit Button (संशोधित करें) */}
                      <button
                        onClick={() => handleOpenEdit(item)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-black text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5 border border-slate-200"
                        title="संशोधित करें"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-blue-600" />
                        <span>संशोधित करें (Edit)</span>
                      </button>

                      {/* Approve Button (स्वीकृत करें - Inform Reporter) */}
                      {(activeTab === 'pending' || activeTab === 'seasonal') && (
                        <>
                          <button
                            onClick={() => handleApprove(item._id || item.id)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs px-4 py-2 rounded-xl shadow-xs transition flex items-center gap-1.5"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>स्वीकृत करें (Approve)</span>
                          </button>

                          <button
                            onClick={() => handleOpenReject(item)}
                            className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-extrabold text-xs px-3.5 py-2 rounded-xl transition flex items-center gap-1.5"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>अस्वीकृत</span>
                          </button>
                        </>
                      )}

                      {/* Send to Admin for Publish Button */}
                      {(activeTab === 'approved' || item.status === 'APPROVED') && (
                        <button
                          onClick={() => handleApplyForPublish(item._id || item.id)}
                          className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-black text-xs px-4 py-2 rounded-xl shadow-md transition flex items-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>एडमिन पब्लिशिंग हेतु भेजें (Apply for Publish)</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold text-slate-600">
              <span>
                पृष्ठ {currentPage} का {totalPages} (कुल {filteredNewsList.length} खबरें)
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
      )}

      {/* EPAPER GENERATOR & MANAGEMENT TAB */}
      {activeTab === 'epaper' && <AdminEpaperPage />}

      {/* ARTICLE PREVIEW MODAL (WITH MOBILE & DESKTOP SWITCHER) */}
      {previewingItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col transition-all duration-300 ${
            previewDevice === 'mobile' ? 'w-full max-w-sm h-[90vh]' : 'w-full max-w-4xl h-[90vh]'
          }`}>
            {/* Modal Header Bar */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-indigo-400" />
                <h3 className="text-sm font-black font-baloo">
                  समाचार पूर्वावलोकन (Article Preview)
                </h3>
              </div>

              {/* Mobile / Desktop Device Switcher */}
              <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
                <button
                  onClick={() => setPreviewDevice('desktop')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition ${
                    previewDevice === 'desktop' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">डेस्कटॉप (Desktop)</span>
                </button>
                <button
                  onClick={() => setPreviewDevice('mobile')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition ${
                    previewDevice === 'mobile' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">मोबाइल (Mobile)</span>
                </button>
              </div>

              <button
                onClick={() => setPreviewingItem(null)}
                className="p-1.5 bg-slate-800 text-slate-300 hover:text-white rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Live Article Body Preview */}
            <div className="p-6 space-y-4 overflow-y-auto flex-1 font-hindi text-slate-900">
              {/* Category & Location Badges */}
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="bg-red-100 text-[#cc0000] px-3 py-1 rounded-full uppercase font-black">
                  {typeof previewingItem.category === 'object'
                    ? (previewingItem.category as any).nameHindi || (previewingItem.category as any).name
                    : previewingItem.category || 'समाचार'}
                </span>
                {previewingItem.subCategory && (
                  <span className="bg-slate-100 text-slate-700 px-3 py-1 rounded-full">
                    {previewingItem.subCategory}
                  </span>
                )}
                <span className="text-slate-500 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-rose-500" />
                  {previewingItem.place || 'वाराणसी'}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-xl sm:text-2xl font-black font-baloo leading-snug text-slate-900">
                {previewingItem.title}
              </h1>

              {/* Reporter Author Meta */}
              <div className="flex items-center justify-between text-xs text-slate-500 font-semibold border-y border-slate-100 py-2.5">
                <span>
                  संवाददाता: <strong>{(previewingItem.author as any)?.displayName || (previewingItem.author as any)?.firstName || 'Senior Reporter'}</strong>
                </span>
                <span>
                  {previewingItem.createdAt ? new Date(previewingItem.createdAt).toLocaleString('hi-IN') : 'हाल ही में'}
                </span>
              </div>

              {/* Featured Image */}
              <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm max-h-80 bg-slate-100">
                <img
                  src={getNewsImageUrl(previewingItem, 0)}
                  alt={previewingItem.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Short Summary Box */}
              {previewingItem.shortDescription && (
                <div className="p-4 bg-amber-50/80 border-l-4 border-amber-500 rounded-r-2xl text-xs font-semibold text-slate-800 italic">
                  "{stripHtml(previewingItem.shortDescription)}"
                </div>
              )}

              {/* Video Embed Player */}
              {previewingItem.youtubeVideoUrl && (
                <div className="p-3 bg-slate-900 rounded-2xl space-y-2">
                  <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                    <VideoIcon className="w-4 h-4 text-rose-500" />
                    वीडियो खबर लिंक (YouTube Video)
                  </span>
                  <a
                    href={previewingItem.youtubeVideoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold text-blue-400 hover:underline flex items-center gap-1"
                  >
                    <span>{previewingItem.youtubeVideoUrl}</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              {/* Full Article Content */}
              <div className="text-xs sm:text-sm text-slate-800 leading-relaxed space-y-3 font-normal pt-2">
                {stripHtml(previewingItem.content || '')}
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                onClick={() => { setPreviewingItem(null); handleOpenEdit(previewingItem); }}
                className="px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-xl text-xs font-black transition flex items-center gap-1.5"
              >
                <Edit3 className="w-4 h-4 text-blue-600" />
                <span>कंटेंट संशोधित करें (Edit Story)</span>
              </button>

              <button
                onClick={() => setPreviewingItem(null)}
                className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-black hover:bg-slate-800 transition"
              >
                बंद करें (Close)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT STORY MODAL (WITH RICH TEXT TOOLBAR & MEDIA PREVIEWS) */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 bg-gradient-to-r from-slate-900 to-amber-950 text-white flex items-center justify-between border-b border-amber-900/50">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-black font-baloo">
                  संपादकीय संशोधन (Edit News Before Approval)
                </h3>
              </div>
              <button
                onClick={() => setEditingItem(null)}
                className="p-1.5 bg-slate-800 text-slate-300 hover:text-white rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-5 overflow-y-auto text-xs font-bold flex-1">
              {/* SECTION 1: BASIC NEWS INFORMATION */}
              <div className="space-y-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-2 text-slate-900 font-extrabold text-xs border-b border-slate-200 pb-2">
                  <FileCheck className="w-4 h-4 text-blue-600" />
                  <span>1. समाचार बुनियादी जानकारी (BASIC NEWS INFORMATION)</span>
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">समाचार शीर्षक (Headline) *</label>
                  <input
                    type="text"
                    required
                    value={editHeadline}
                    onChange={(e) => setEditHeadline(e.target.value)}
                    placeholder="जैसे: वाराणसी में स्मार्ट सिटी परियोजनाओं का शिलान्यास"
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">विषय / Tagline (Optional)</label>
                  <input
                    type="text"
                    value={editSubject}
                    onChange={(e) => setEditSubject(e.target.value)}
                    placeholder="जैसे: सुरक्षा व विकास की बड़ी पहल"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">संक्षिप्त विवरण / Short Summary (1–3 Lines) *</label>
                  <textarea
                    rows={2}
                    value={editSummary}
                    onChange={(e) => setEditSummary(e.target.value)}
                    placeholder="संक्षेप में समाचार का सारांश लिखें..."
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-extrabold mb-1">मुख्य श्रेणी (Category) *</label>
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500 transition"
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
                    <label className="block text-slate-700 font-extrabold mb-1">उप-श्रेणी (SubCategory)</label>
                    <input
                      type="text"
                      value={editSubCategory}
                      onChange={(e) => setEditSubCategory(e.target.value)}
                      placeholder="जैसे: क्रिकेट / विधानसभा"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500 transition"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION 2: LOCATION DETAILS */}
              <div className="space-y-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-2 text-slate-900 font-extrabold text-xs border-b border-slate-200 pb-2">
                  <MapPin className="w-4 h-4 text-emerald-600" />
                  <span>2. लोकेशन विवरण (LOCATION DETAILS)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-slate-700 font-extrabold mb-1">राज्य (State) *</label>
                    <input
                      type="text"
                      value={editStateText}
                      onChange={(e) => setEditStateText(e.target.value)}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-extrabold mb-1">ज़िला (District)</label>
                    <input
                      type="text"
                      value={editDistrictText}
                      onChange={(e) => setEditDistrictText(e.target.value)}
                      placeholder="जैसे: वाराणसी"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-extrabold mb-1">तहसील या शहर (Tehsil/City)</label>
                    <input
                      type="text"
                      value={editTehsilText}
                      onChange={(e) => setEditTehsilText(e.target.value)}
                      placeholder="जैसे: शिवपुर"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-extrabold mb-1">स्थान नाम (Place Name)</label>
                    <input
                      type="text"
                      value={editPlace}
                      onChange={(e) => setEditPlace(e.target.value)}
                      placeholder="जैसे: सारनाथ"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">विस्तृत पता (Full Address)</label>
                  <input
                    type="text"
                    value={editAddress}
                    onChange={(e) => setEditAddress(e.target.value)}
                    placeholder="जैसे: सारनाथ संग्रहालय के पास, वाराणसी"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 transition"
                  />
                </div>
              </div>

              {/* SECTION 3: FEATURED MEDIA */}
              <div className="space-y-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-2 text-slate-900 font-extrabold text-xs border-b border-slate-200 pb-2">
                  <ImageIcon className="w-4 h-4 text-purple-600" />
                  <span>3. मीडिया फ़ाइलें (FEATURED MEDIA)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Banner Image URL */}
                  <div className="space-y-2">
                    <label className="block text-slate-700 font-extrabold flex items-center gap-1.5">
                      <ImageIcon className="w-4 h-4 text-blue-600" />
                      <span>मुख्य फोटो URL (Featured Image URL) *</span>
                    </label>
                    <input
                      type="url"
                      value={editImageUrl}
                      onChange={(e) => setEditImageUrl(e.target.value)}
                      placeholder="https://domain.com/image.jpg..."
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 transition"
                    />

                    {/* Image Preview Box */}
                    {editImageUrl && (
                      <div className="relative w-full h-24 rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                        <img src={editImageUrl} alt="Preview" className="w-full h-full object-cover" />
                        <span className="absolute bottom-1 right-1 bg-slate-950/70 text-white text-[9px] px-2 py-0.5 rounded-md font-bold">
                          फोटो पूर्वावलोकन (Preview)
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Video URL */}
                  <div className="space-y-2">
                    <label className="block text-slate-700 font-extrabold flex items-center gap-1.5">
                      <VideoIcon className="w-4 h-4 text-rose-600" />
                      <span>यूट्यूब वीडियो URL (YouTube Video URL)</span>
                    </label>
                    <input
                      type="url"
                      value={editVideoUrl}
                      onChange={(e) => setEditVideoUrl(e.target.value)}
                      placeholder="https://www.youtube.com/watch?v=..."
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 transition"
                    />

                    {/* Video Helper Badge */}
                    {editVideoUrl && (
                      <div className="p-2 bg-rose-50 border border-rose-200 rounded-xl text-[10px] font-bold text-rose-800 flex items-center gap-1.5">
                        <VideoIcon className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                        <span>वीडियो लिंक संलग्न है। पाठक इसे लाइव देख सकेंगे।</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION 4: FULL NEWS ARTICLE CONTENT */}
              <div className="space-y-2 bg-slate-50/80 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <span className="text-slate-900 font-extrabold text-xs flex items-center gap-2">
                    <Edit3 className="w-4 h-4 text-amber-600" />
                    <span>4. समाचार विस्तृत सामग्री (FULL NEWS ARTICLE CONTENT) *</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-bold">टेक्स्ट फॉर्मेटिंग टूलबार</span>
                </div>

                {/* Rich Formatting Toolbar */}
                <div className="bg-white p-1.5 rounded-xl border border-slate-200 flex flex-wrap items-center gap-1">
                  <button
                    type="button"
                    onClick={() => applyTextFormat('bold')}
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-lg font-black text-xs flex items-center gap-1 border border-slate-200"
                  >
                    <Bold className="w-3.5 h-3.5" />
                    <span>बोल्ड</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyTextFormat('italic')}
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-lg font-bold text-xs flex items-center gap-1 border border-slate-200"
                  >
                    <Italic className="w-3.5 h-3.5" />
                    <span>इटैलिक</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyTextFormat('heading')}
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-lg font-bold text-xs flex items-center gap-1 border border-slate-200"
                  >
                    <Heading className="w-3.5 h-3.5" />
                    <span>हेडिंग</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyTextFormat('list')}
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-lg font-bold text-xs flex items-center gap-1 border border-slate-200"
                  >
                    <List className="w-3.5 h-3.5" />
                    <span>सूची (List)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyTextFormat('quote')}
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-900 rounded-lg font-bold text-xs flex items-center gap-1 border border-slate-200"
                  >
                    <Quote className="w-3.5 h-3.5" />
                    <span>उद्धरण</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyTextFormat('clean')}
                    className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg font-bold text-xs flex items-center gap-1 border border-rose-200 ml-auto"
                  >
                    <Eraser className="w-3.5 h-3.5 text-rose-600" />
                    <span>HTML हटाएं</span>
                  </button>
                </div>

                <textarea
                  rows={6}
                  required
                  value={editContent}
                  onChange={(e) => setEditContent(e.target.value)}
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 transition"
                />
              </div>

              {/* SECTION 5: HOMEPAGE SECTIONS PLACEMENT & FLAGS */}
              <div className="space-y-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-2 text-slate-900 font-extrabold text-xs border-b border-slate-200 pb-2">
                  <CheckSquare className="w-4 h-4 text-blue-600" />
                  <span>5. होमपेज सेक्शंस एवं डिस्प्ले फ़्लैग्स (HOMEPAGE SECTIONS & PLACEMENT FLAGS)</span>
                </div>

                <p className="text-[11px] text-slate-500 font-semibold">
                  चुनें कि एडमिन के अप्रूव/पब्लिश करने के बाद यह समाचार होमपेज के किन-किन सेक्शंस में दिखाई देगा:
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1">
                  <label className="flex items-center gap-2 cursor-pointer bg-white p-2.5 rounded-xl border border-slate-200 hover:border-red-300 transition">
                    <input
                      type="checkbox"
                      checked={editIsBreaking}
                      onChange={(e) => setEditIsBreaking(e.target.checked)}
                      className="w-4 h-4 text-red-600 rounded focus:ring-red-500 cursor-pointer"
                    />
                    <span className="text-[11px] font-black text-slate-900">🔴 ब्रेकिंग न्यूज़ (breakingNews)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer bg-white p-2.5 rounded-xl border border-slate-200 hover:border-amber-300 transition">
                    <input
                      type="checkbox"
                      checked={editIsFeatured}
                      onChange={(e) => setEditIsFeatured(e.target.checked)}
                      className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500 cursor-pointer"
                    />
                    <span className="text-[11px] font-black text-slate-900">⭐ मुख्य समाचार (mainNews / heroNews)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer bg-white p-2.5 rounded-xl border border-slate-200 hover:border-blue-300 transition">
                    <input
                      type="checkbox"
                      checked={editIsTrending}
                      onChange={(e) => setEditIsTrending(e.target.checked)}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
                    />
                    <span className="text-[11px] font-black text-slate-900">⚡ ट्रेंडिंग न्यूज़ (trendingNews)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer bg-slate-100 p-2.5 rounded-xl border border-slate-200 opacity-90">
                    <input
                      type="checkbox"
                      checked={true}
                      readOnly
                      className="w-4 h-4 text-slate-600 rounded cursor-not-allowed"
                    />
                    <span className="text-[11px] font-black text-slate-800">🗂️ कैटेगरी अनुसार समाचार (categorySections)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer bg-slate-100 p-2.5 rounded-xl border border-slate-200 opacity-90">
                    <input
                      type="checkbox"
                      checked={true}
                      readOnly
                      className="w-4 h-4 text-slate-600 rounded cursor-not-allowed"
                    />
                    <span className="text-[11px] font-black text-slate-800">🏛️ राज्य अनुसार समाचार (stateSections)</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer bg-white p-2.5 rounded-xl border border-slate-200 hover:border-emerald-300 transition">
                    <input
                      type="checkbox"
                      checked={editAllowComments}
                      onChange={(e) => setEditAllowComments(e.target.checked)}
                      className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
                    />
                    <span className="text-[11px] font-black text-slate-900">💬 टिप्पणियाँ (allowComments)</span>
                  </label>
                </div>

                {/* Section Display Rules Banner */}
                <div className="bg-blue-50 border border-blue-200 p-2.5 rounded-xl text-[11px] text-blue-900 font-semibold space-y-0.5">
                  <p className="font-bold text-blue-800">सेक्शन डिस्प्ले नियम (Section Display Rules):</p>
                  <ul className="list-disc pl-4 space-y-0.5 text-[10px] text-blue-900/90 font-medium">
                    <li>
                      <strong>यदि कोई स्पेशल फ़्लैग (breaking / main / trending) चुना गया है:</strong> यह समाचार उस स्पेशल सेक्शन के साथ-साथ चुनी हुई कैटेगरी (`categorySections`) और राज्य (`stateSections`) में भी प्रदर्शित होगा।
                    </li>
                    <li>
                      <strong>यदि ऊपर के 3 स्पेशल फ़्लैग नहीं चुने गए हैं:</strong> तो यह समाचार केवल अपनी चुनी हुई कैटेगरी (`categorySections`), राज्य (`stateSections`) और ताज़ा ख़बरें (`latestNews`) में ही प्रदर्शित होगा।
                    </li>
                  </ul>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2.5 bg-slate-100 text-slate-700 rounded-2xl font-bold hover:bg-slate-200 transition"
                >
                  रद्द करें (Cancel)
                </button>

                <button
                  type="submit"
                  disabled={isSavingEdit}
                  className="px-6 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-2xl font-black shadow-md transition flex items-center gap-2 disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  <span>{isSavingEdit ? 'सहेज रहे हैं...' : 'बदलाव सहेजें (Save Changes)'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* REJECTION REASON MODAL */}
      {rejectingItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-4 bg-rose-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <XCircle className="w-5 h-5" />
                <h3 className="text-sm font-black font-baloo">खबर अस्वीकृति (Rejection Feedback)</h3>
              </div>
              <button onClick={() => setRejectingItem(null)} className="p-1 text-white hover:opacity-80">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmitReject} className="p-5 space-y-4 text-xs font-bold">
              <p className="text-slate-700 font-medium">
                खबर <strong>"{rejectingItem.title}"</strong> को अस्वीकृत करने का कारण लिखें। यह फीडबैक रिपोर्टर के पास जाएगा।
              </p>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">कारण (Rejection Reason) *</label>
                <textarea
                  rows={3}
                  required
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="जैसे: तथ्यों की पुनः पुष्टि करें..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-rose-500 transition"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectingItem(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReject}
                  className="px-5 py-2 bg-rose-600 text-white font-black rounded-xl hover:bg-rose-500 shadow-md transition disabled:opacity-50"
                >
                  {isSubmittingReject ? 'प्रोसेसिंग...' : 'अस्वीकृत करें (Reject)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
