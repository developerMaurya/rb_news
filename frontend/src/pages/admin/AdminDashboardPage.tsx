import React, { useState, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../../stores/authStore';
import { adminApi } from '../../api/admin.api';
import { newsApi } from '../../api/news.api';
import { categoryApi } from '../../api/category.api';
import { sosApi, SOSAlertItem } from '../../api/sos.api';
import { toast } from '../../stores/toastStore';
import { SEOHead } from '../../components/common/SEOHead';
import { NewsItem } from '../../types';
import { getNewsImageUrl } from '../../utils/imageHelper';
import {
  Newspaper,
  Users,
  Eye,
  Image as ImageIcon,
  Zap,
  Radio,
  Video,
  Plus,
  CheckCircle2,
  Send,
  XCircle,
  Globe,
  Search,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Edit3,
  Flame,
  Smartphone,
  Monitor,
  ExternalLink,
  MapPin,
  X,
  Bold,
  Italic,
  List,
  Heading,
  Quote,
  Eraser,
  Save,
  Video as VideoIcon,
  CheckSquare
} from 'lucide-react';
import { PermissionGuard } from '../../components/common/PermissionGuard';
import { SystemPermissions } from '../../types';

export const AdminDashboardPage: React.FC = () => {
  const { user } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'approved';

  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc' | 'title' | 'views'>('desc');
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState('');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Article Preview Modal State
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

  // Fetch Dashboard High-level Stats
  const { data: dashboardResponse, refetch: refetchStats } = useQuery({
    queryKey: ['adminDashboardHome'],
    queryFn: () => adminApi.getDashboardHome(),
    staleTime: 1000 * 60 * 2,
  });

  // Fetch News Items based on active tab
  const { data: newsResponse, isLoading, refetch: refetchNews } = useQuery({
    queryKey: ['adminNewsDataQueue', activeTab],
    queryFn: () => newsApi.getNews({ 
      status: activeTab === 'approved' ? 'APPROVED' : activeTab === 'published' ? 'PUBLISHED' : activeTab === 'rejected' ? 'REJECTED' : undefined, 
      limit: 150 
    }),
  });

  const rawNewsList: NewsItem[] = useMemo(() => newsResponse?.data || [], [newsResponse?.data]);

  // Fetch Categories for filtering & editing
  const { data: categoryData } = useQuery({
    queryKey: ['dbCategoriesAdmin'],
    queryFn: () => categoryApi.getCategories(),
  });
  const categories = useMemo(() => categoryData?.data || [], [categoryData?.data]);

  // Fetch Users for Users Tab
  const { data: usersData, refetch: refetchUsers } = useQuery({
    queryKey: ['adminUsersListTab', activeTab],
    queryFn: () => adminApi.getUsers({ limit: 100 }),
    enabled: activeTab === 'users',
  });

  // Fetch Reporters for Reporters Tab
  const { data: reportersData, refetch: refetchReporters } = useQuery({
    queryKey: ['adminReportersListTab', activeTab],
    queryFn: () => adminApi.getReportersList(),
    enabled: activeTab === 'reporters',
  });

  // Fetch SubAdmins for SubAdmins Tab
  const { data: subadminsData, refetch: refetchSubadmins } = useQuery({
    queryKey: ['adminSubadminsListTab', activeTab],
    queryFn: () => adminApi.getSubAdminsList(),
    enabled: activeTab === 'subadmins',
  });

  // Fetch Comments for Governance Tab
  const { data: commentsData, refetch: refetchComments } = useQuery({
    queryKey: ['adminCommentsListTab', activeTab],
    queryFn: () => adminApi.getCommentsList(),
    enabled: activeTab === 'comments',
  });

  // Fetch Moderation Reports Tab
  const { data: reportsData, refetch: refetchReports } = useQuery({
    queryKey: ['adminReportsListTab', activeTab],
    queryFn: () => adminApi.getReportsList(),
    enabled: activeTab === 'reports',
  });

  // Fetch Notifications Tab
  const { data: notificationsData, refetch: refetchNotifications } = useQuery({
    queryKey: ['adminNotificationsListTab', activeTab],
    queryFn: () => adminApi.getNotificationsList(),
    enabled: activeTab === 'notifications',
  });

  // Fetch Activity & Audit Logs Tab
  const { data: activityLogsData } = useQuery({
    queryKey: ['adminActivityLogsTab', activeTab],
    queryFn: () => adminApi.getActivityLogs(),
    enabled: activeTab === 'logs',
  });

  // Fetch Analytics Tab
  const { data: analyticsData } = useQuery({
    queryKey: ['adminAnalyticsSummaryTab', activeTab],
    queryFn: () => adminApi.getAnalyticsSummary(),
    enabled: activeTab === 'analytics',
  });

  // Fetch Pending SOS Alerts for Top Emergency Alert Banner
  const { data: sosAlertsData, refetch: refetchSosBanner } = useQuery({
    queryKey: ['adminSosAlertsTopBanner'],
    queryFn: () => sosApi.getAlerts({ status: 'PENDING', limit: 1 }),
    refetchInterval: 1000 * 10,
  });

  const latestPendingSos: SOSAlertItem | null = sosAlertsData?.data?.[0] || null;

  // Helper to strip HTML tags
  const stripHtml = (html: string) => {
    if (!html) return '';
    return html.replace(/<[^>]*>?/gm, '').trim();
  };

  // Filtered & Sorted News List (Default sorted DESCENDING by created date)
  const filteredNewsList = useMemo(() => {
    return rawNewsList
      .filter((item) => {
        if (activeTab === 'breaking') {
          if (!item.isBreaking) return false;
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

  // Handle 1-Click Live Publish (Publish to Homepage)
  const handlePublish = async (id: string) => {
    try {
      const res = await newsApi.publishNews(id);
      if (res.success) {
        toast.success('🚀 खबर सफलतापूर्वक होमपेज पर लाइव पblish कर दी गई है!');
        refetchNews();
        refetchStats();
      }
    } catch (err: any) {
      toast.error(err.message || 'पब्लिशिंग में त्रुटि हुई।');
    }
  };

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
        refetchNews();
      }
    } catch (err: any) {
      toast.error(err.message || 'कंटेंट सहेजने में त्रुटि आई।');
    } finally {
      setIsSavingEdit(false);
    }
  };

  // Open Reject Modal
  const handleOpenReject = (item: NewsItem) => {
    setRejectingItem(item);
    setRejectionReason('संशोधन आवश्यक है।');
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
        refetchNews();
        refetchStats();
      }
    } catch (err: any) {
      toast.error(err.message || 'अस्वीकृति विफल।');
    } finally {
      setIsSubmittingReject(false);
    }
  };

  const data = dashboardResponse?.data || {};

  const statCards = [
    { label: 'कुल समाचार (Total)', value: data.totalNews ?? rawNewsList.length, icon: Newspaper, color: 'text-red-600', bg: 'bg-red-50' },
    { label: 'लाइव पब्लिश (Published)', value: data.publishedNews ?? 0, icon: CheckCircle2, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'स्वीकृत पब्लिश क्यू (Approved)', value: rawNewsList.filter(i => i.status === 'APPROVED').length, icon: Send, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'ब्रेकिंग न्यूज़ (Breaking)', value: data.breakingNewsCount ?? 0, icon: Zap, color: 'text-yellow-600', bg: 'bg-yellow-50' },
    { label: 'लाइव ब्लॉग (Live Blogs)', value: data.liveBlogCount ?? 0, icon: Radio, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'वीडियो समाचार (Videos)', value: data.videoCount ?? 0, icon: Video, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'फोटो गैलरी (Galleries)', value: data.galleryCount ?? 0, icon: ImageIcon, color: 'text-pink-600', bg: 'bg-pink-50' },
    { label: 'सक्रिय यूज़र्स (Users)', value: data.userCount ?? 0, icon: Users, color: 'text-indigo-600', bg: 'bg-indigo-50' },
  ];

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title="मास्टर एडमिन डैशबोर्ड - Jan Samvad Admin" />

      {/* 🚨 LIVE EMERGENCY SOS ALERT TOP BANNER */}
      {latestPendingSos && (
        <div className="bg-gradient-to-r from-red-600 via-rose-700 to-slate-950 text-white rounded-3xl p-5 sm:p-6 shadow-xl border-2 border-rose-500 animate-pulse font-hindi">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center border border-white/30 shrink-0">
                <ShieldAlert className="w-7 h-7 text-amber-300 animate-bounce" />
              </div>
              <div>
                <span className="text-[10px] font-black text-amber-300 uppercase tracking-widest block">
                  🚨 लाइव आपातकालीन SOS अलर्ट प्राप्त हुआ! (Live Emergency Alert)
                </span>
                <h3 className="text-base sm:text-lg font-black text-white font-baloo">
                  {latestPendingSos.senderName} ({latestPendingSos.senderRole || 'REPORTER'}) द्वारा SOS अलर्ट प्रेषित किया गया!
                </h3>
                <p className="text-xs text-rose-100 font-medium mt-0.5 max-w-2xl">
                  "{latestPendingSos.message}"
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {latestPendingSos.latitude && latestPendingSos.longitude && (
                <a
                  href={`https://www.google.com/maps?q=${latestPendingSos.latitude},${latestPendingSos.longitude}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 bg-white text-rose-950 font-black text-xs rounded-xl shadow-xs hover:bg-rose-50 transition flex items-center gap-1.5"
                >
                  <Globe className="w-3.5 h-3.5 text-rose-600" />
                  <span>🗺️ Google Maps देखें</span>
                </a>
              )}

              <button
                onClick={async () => {
                  await sosApi.updateStatus(latestPendingSos.id || latestPendingSos._id!, 'RESOLVED');
                  toast.success('SOS अलर्ट निस्तारित किया गया!');
                  refetchSosBanner();
                }}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>✓ निस्तारित (Resolve)</span>
              </button>

              <Link
                to="/admin/settings/master"
                className="px-3 py-2 bg-slate-900/80 hover:bg-slate-900 text-amber-300 font-black text-xs rounded-xl transition border border-slate-800"
              >
                ⚙️ सभी SOS अलर्ट्स
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Chief Admin Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-black text-red-400 uppercase tracking-widest block mb-1">
            👑 चीफ एडिटर / मास्टर पब्लिशिंग डेस्क (Master Chief Admin)
          </span>
          <h1 className="text-xl sm:text-3xl font-black text-white font-baloo">
            नमस्ते, {user?.displayName || 'मुख्य संपादक'}! 👋
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
            सभी 17 एडमिन मॉड्युल्स का पूर्ण नियंत्रण केंद्र (Complete 17-Module Executive Admin Suite).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <PermissionGuard permission={SystemPermissions.NEWS_CREATE}>
            <Link
              to="/dashboard/reporter/create"
              className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2.5 rounded-2xl shadow-md transition"
            >
              <Plus className="w-4 h-4" /> नया समाचार जोड़ें
            </Link>
          </PermissionGuard>
        </div>
      </div>

      {/* 17-MODULE EXECUTIVE ADMIN SUITE SWITCHER BAR */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200 shadow-sm overflow-x-auto custom-red-scrollbar">
        <div className="flex items-center gap-2 min-w-max text-xs font-black">
          {[
            { id: 'approved', label: '📊 1. डैशबोर्ड (Overview)' },
            { id: 'users', label: '👥 2. यूज़र्स (User Mgmt)' },
            { id: 'reporters', label: '🎙️ 3. रिपोर्टर्स (Reporters)' },
            { id: 'subadmins', label: '🛡️ 4. सब-एडमिन (SubAdmins)' },
            { id: 'news', label: '🗞️ 5. समाचार हब (Executive News)' },
            { id: 'workflow', label: '📝 6. संपादकीय वर्कफ़्लो (Workflow)' },
            { id: 'categories', label: '📁 7. श्रेणियां (Categories)' },
            { id: 'subcategories', label: '📂 8. उप-श्रेणियां (SubCategories)' },
            { id: 'locations', label: '🗺️ 9. राज्य व ज़िले (Locations)' },
            { id: 'tags', label: '🏷️ 10. टैग्स (Tags)' },
            { id: 'media', label: '🖼️ 11. मीडिया (Media Library)' },
            { id: 'comments', label: '💬 12. टिप्पणियां (Comments)' },
            { id: 'reports', label: '🚩 13. फ़्लैग रिपोर्ट (Moderation)' },
            { id: 'notifications', label: '🔔 14. नोटिफिकेशन्स (Dispatch)' },
            { id: 'logs', label: '📜 15. ऑडिट लॉग्स (Security Logs)' },
            { id: 'analytics', label: '📈 16. एनालिटिक्स (Analytics)' },
            { id: 'profile', label: '⚙️ 17. एडमिन प्रोफाइल (Profile)' },
          ].map((mod) => (
            <button
              key={mod.id}
              onClick={() => { setSearchParams({ tab: mod.id }); setCurrentPage(1); }}
              className={`px-3.5 py-2 rounded-xl transition shrink-0 border ${
                activeTab === mod.id
                  ? 'bg-red-600 text-white border-red-600 shadow-md font-black'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100 font-bold'
              }`}
            >
              {mod.label}
            </button>
          ))}
        </div>
      </div>

      {/* Metric Stat Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div key={i} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold text-slate-500 truncate">{card.label}</span>
                <div className={`p-1.5 rounded-lg ${card.bg}`}>
                  <Icon className={`w-3.5 h-3.5 ${card.color}`} />
                </div>
              </div>
              <h3 className="text-xl font-black text-slate-900 font-baloo">{card.value}</h3>
            </div>
          );
        })}
      </div>

      {/* CONDITIONAL TAB PANELS FOR ALL 17 ADMIN MODULES */}
      {activeTab === 'users' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 font-hindi">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-black text-slate-900 font-baloo flex items-center gap-2">
              <Users className="w-5 h-5 text-red-600" /> यूज़र व कर्मचारी प्रबंधन (User Management - Module 2)
            </h2>
            <Link to="/admin/users" className="bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2 rounded-xl shadow-xs">
              + नया यूज़र / स्टाफ जोड़ें
            </Link>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {(usersData?.data || []).map((u: any) => (
              <div key={u._id || u.id} className="py-3 flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-slate-900">{u.firstName} {u.lastName || ''} ({u.email})</h4>
                  <span className="text-[10px] text-slate-500 font-semibold">रोल: <strong className="text-red-600">{u.role}</strong> | स्थिति: {u.isActive ? 'सक्रिय' : 'निष्क्रीय'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-lg font-bold text-[10px] ${u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>
                    {u.isActive ? 'ACTIVE' : 'INACTIVE'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'reporters' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 font-hindi">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-black text-slate-900 font-baloo flex items-center gap-2">
              <Users className="w-5 h-5 text-red-600" /> संवाददाता डायरेक्टरी व परफॉरमेंस (Reporter Management - Module 3)
            </h2>
            <Link to="/admin/reporters" className="bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2 rounded-xl shadow-xs">
              + नया संवाददाता पंजीकृत करें
            </Link>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {(reportersData?.data || []).map((r: any) => (
              <div key={r._id || r.id} className="py-3 flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-slate-900">{r.displayName || r.firstName} ({r.email})</h4>
                  <span className="text-[10px] text-slate-500 font-semibold">ब्यूरो: वाराणसी | प्रकाशित खबरें: {r.publishedNewsCount || 0}</span>
                </div>
                <span className="bg-blue-100 text-blue-800 font-bold px-2.5 py-1 rounded-lg text-[10px]">
                  REPORTER
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'subadmins' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 font-hindi">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-black text-slate-900 font-baloo flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-red-600" /> सब-एडमिन एडिटोरियल रिव्यु (SubAdmin Management - Module 4)
            </h2>
            <Link to="/admin/roles" className="bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2 rounded-xl shadow-xs">
              + सब-एडमिन जोड़ें
            </Link>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {(subadminsData?.data || []).map((s: any) => (
              <div key={s._id || s.id} className="py-3 flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-slate-900">{s.displayName || s.firstName} ({s.email})</h4>
                  <span className="text-[10px] text-slate-500 font-semibold">सब-एडमिन रिव्यु ऑडिट | परफॉरमेंस: उत्तम</span>
                </div>
                <span className="bg-purple-100 text-purple-800 font-bold px-2.5 py-1 rounded-lg text-[10px]">
                  SUBADMIN / EDITOR
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'comments' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 font-hindi">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-black text-slate-900 font-baloo flex items-center gap-2">
              <Globe className="w-5 h-5 text-red-600" /> पाठकों की टिप्पणियां गवर्नेंस (Comments Governance - Module 12)
            </h2>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {(commentsData?.data || []).map((c: any) => (
              <div key={c._id || c.id} className="py-3 flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-slate-900">{c.content || 'टिप्पणी पाठ'}</h4>
                  <span className="text-[10px] text-slate-500 font-semibold">यूज़र: {c.userName || 'पाठक'} | स्थिति: {c.isApproved ? 'स्वीकृत' : 'लंबित'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => adminApi.approveComment(c._id || c.id).then(() => refetchComments())} className="bg-emerald-100 text-emerald-800 font-extrabold px-2.5 py-1 rounded-lg text-[10px]">
                    स्वीकारें
                  </button>
                  <button onClick={() => adminApi.rejectComment(c._id || c.id).then(() => refetchComments())} className="bg-rose-100 text-rose-800 font-extrabold px-2.5 py-1 rounded-lg text-[10px]">
                    अस्वीकारें
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 font-hindi">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-black text-slate-900 font-baloo flex items-center gap-2">
              <Zap className="w-5 h-5 text-red-600" /> नोटिफिकेशन्स ब्रॉडकास्ट (Notifications Dispatcher - Module 14)
            </h2>
            <Link to="/admin/notifications" className="bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2 rounded-xl shadow-xs">
              + नया नोटिफिकेशन भेजें
            </Link>
          </div>
          <div className="divide-y divide-slate-100 text-xs">
            {(notificationsData?.data || []).map((n: any) => (
              <div key={n._id || n.id} className="py-3 flex items-center justify-between">
                <div>
                  <h4 className="font-extrabold text-slate-900">{n.title}</h4>
                  <p className="text-slate-600 font-medium">{n.body}</p>
                </div>
                <span className="bg-slate-100 text-slate-700 font-bold px-2.5 py-1 rounded-lg text-[10px]">
                  DISPATCHED
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Master Publishing Queue Console */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        {/* Console Header & Tab Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-red-600" />
            <h2 className="text-base font-black text-slate-900 font-baloo">
              मास्टर पब्लिशिंग डेस्क (Master Publishing Hub)
            </h2>
            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
              {filteredNewsList.length} खबरें
            </span>
          </div>

          {/* Sub-Tab Filter Switcher */}
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl text-xs font-bold">
            <button
              onClick={() => { setSearchParams({ tab: 'approved' }); setCurrentPage(1); }}
              className={`px-3.5 py-1.5 rounded-xl transition ${
                activeTab === 'approved' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              स्वीकृत पब्लिश क्यू (Ready)
            </button>
            <button
              onClick={() => { setSearchParams({ tab: 'published' }); setCurrentPage(1); }}
              className={`px-3.5 py-1.5 rounded-xl transition ${
                activeTab === 'published' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              लाइव पब्लिश (Live)
            </button>
            <button
              onClick={() => { setSearchParams({ tab: 'breaking' }); setCurrentPage(1); }}
              className={`px-3.5 py-1.5 rounded-xl transition ${
                activeTab === 'breaking' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              ब्रेकिंग न्यूज़
            </button>
            <button
              onClick={() => { setSearchParams({ tab: 'rejected' }); setCurrentPage(1); }}
              className={`px-3.5 py-1.5 rounded-xl transition ${
                activeTab === 'rejected' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              अस्वीकृत सूची
            </button>
          </div>
        </div>

        {/* Search, Category & Sort Toolbar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Live Search Input */}
          <div className="relative sm:col-span-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="शीर्षक, स्थान या रिपोर्टर नाम से खोजें..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-red-500 transition"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategoryFilter}
              onChange={(e) => { setSelectedCategoryFilter(e.target.value); setCurrentPage(1); }}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-red-500 transition"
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
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-red-500 transition"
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
            <Newspaper className="w-10 h-10 text-slate-300 mx-auto" />
            <p>इस श्रेणी या क्यू में कोई खबर उपलब्ध नहीं है।</p>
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
                        <span className="bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full border border-emerald-200 uppercase">
                          📍 {item.place || 'वाराणसी'}
                        </span>
                        <span className="text-red-600 uppercase font-black">
                          • {catName}
                        </span>
                        {item.youtubeVideoUrl && (
                          <span className="bg-rose-100 text-rose-700 px-2 py-0.5 rounded-full flex items-center gap-1 font-bold">
                            <VideoIcon className="w-3 h-3 text-rose-600" />
                            वीडियो समाचार
                          </span>
                        )}
                        {item.isBreaking && (
                          <span className="bg-amber-600 text-white px-2 py-0.5 rounded-full flex items-center gap-1 font-extrabold animate-pulse">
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

                  {/* Admin Action Buttons */}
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
                      <span>संशोधित करें</span>
                    </button>

                    {/* 1-Click Live Publish Button */}
                    {(activeTab === 'approved' || item.status === 'APPROVED') && (
                      <button
                        onClick={() => handlePublish(item._id || item.id)}
                        className="bg-red-600 hover:bg-red-500 text-white font-black text-xs px-4 py-2 rounded-xl shadow-md transition flex items-center gap-1.5"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>🚀 लाइव पब्लिश करें (Publish)</span>
                      </button>
                    )}

                    {/* Reject Button */}
                    {activeTab === 'approved' && (
                      <button
                        onClick={() => handleOpenReject(item)}
                        className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-extrabold text-xs px-3 py-2 rounded-xl transition flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>अस्वीकृत</span>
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

      {/* ARTICLE PREVIEW MODAL (WITH MOBILE & DESKTOP SWITCHER) */}
      {previewingItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className={`bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col transition-all duration-300 ${
            previewDevice === 'mobile' ? 'w-full max-w-sm h-[90vh]' : 'w-full max-w-4xl h-[90vh]'
          }`}>
            {/* Modal Header Bar */}
            <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Eye className="w-5 h-5 text-red-400" />
                <h3 className="text-sm font-black font-baloo">
                  चीफ एडिटर पूर्वावलोकन (Master Article Preview)
                </h3>
              </div>

              {/* Mobile / Desktop Device Switcher */}
              <div className="flex items-center gap-1 bg-slate-800 p-1 rounded-xl">
                <button
                  onClick={() => setPreviewDevice('desktop')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition ${
                    previewDevice === 'desktop' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">डेस्कटॉप (Desktop)</span>
                </button>
                <button
                  onClick={() => setPreviewDevice('mobile')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition ${
                    previewDevice === 'mobile' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'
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
                <div className="p-4 bg-red-50/80 border-l-4 border-red-500 rounded-r-2xl text-xs font-semibold text-slate-800 italic">
                  "{stripHtml(previewingItem.shortDescription)}"
                </div>
              )}

              {/* Video Embed Player */}
              {previewingItem.youtubeVideoUrl && (
                <div className="p-3 bg-slate-900 rounded-2xl space-y-2">
                  <span className="text-xs font-bold text-red-400 flex items-center gap-1">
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
                <span>संशोधित करें (Edit Story)</span>
              </button>

              <button
                onClick={() => { setPreviewingItem(null); handlePublish(previewingItem._id || previewingItem.id); }}
                className="px-6 py-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-black shadow-md transition flex items-center gap-1.5"
              >
                <Send className="w-4 h-4" />
                <span>🚀 1-क्लिक में लाइव पब्लिश करें</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT STORY MODAL */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 bg-gradient-to-r from-slate-900 to-red-950 text-white flex items-center justify-between border-b border-red-900/50">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-red-400" />
                <h3 className="text-base font-black font-baloo">
                  संपादकीय संशोधन (Edit News Before Live Publishing)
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
                  <Newspaper className="w-4 h-4 text-red-600" />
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
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">विषय / Tagline (Optional)</label>
                  <input
                    type="text"
                    value={editSubject}
                    onChange={(e) => setEditSubject(e.target.value)}
                    placeholder="जैसे: सुरक्षा व विकास की बड़ी पहल"
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-red-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">संक्षिप्त विवरण / Short Summary (1–3 Lines) *</label>
                  <textarea
                    rows={2}
                    value={editSummary}
                    onChange={(e) => setEditSummary(e.target.value)}
                    placeholder="संक्षेप में समाचार का सारांश लिखें..."
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-red-500 transition"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-700 font-extrabold mb-1">मुख्य श्रेणी (Category) *</label>
                    <select
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500 transition"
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
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500 transition"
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
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-extrabold mb-1">ज़िला (District)</label>
                    <input
                      type="text"
                      value={editDistrictText}
                      onChange={(e) => setEditDistrictText(e.target.value)}
                      placeholder="जैसे: वाराणसी"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-extrabold mb-1">तहसील या शहर (Tehsil/City)</label>
                    <input
                      type="text"
                      value={editTehsilText}
                      onChange={(e) => setEditTehsilText(e.target.value)}
                      placeholder="जैसे: शिवपुर"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500 transition"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-extrabold mb-1">स्थान नाम (Place Name)</label>
                    <input
                      type="text"
                      value={editPlace}
                      onChange={(e) => setEditPlace(e.target.value)}
                      placeholder="जैसे: सारनाथ"
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500 transition"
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
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-red-500 transition"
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
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-red-500 transition"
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
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-red-500 transition"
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
                    <Edit3 className="w-4 h-4 text-red-600" />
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
                  className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-red-500 transition"
                />
              </div>

              {/* SECTION 5: HOMEPAGE SECTIONS PLACEMENT & FLAGS */}
              <div className="space-y-3 bg-slate-50/80 p-4 rounded-2xl border border-slate-200">
                <div className="flex items-center gap-2 text-slate-900 font-extrabold text-xs border-b border-slate-200 pb-2">
                  <CheckSquare className="w-4 h-4 text-red-600" />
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
                  className="px-6 py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-2xl font-black shadow-md transition flex items-center gap-2 disabled:opacity-50"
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
                खबर <strong>"{rejectingItem.title}"</strong> को अस्वीकृत करने का कारण लिखें।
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
