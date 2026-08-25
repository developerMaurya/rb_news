import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { newsApi } from '../../api/news.api';
import { adminApi } from '../../api/admin.api';
import { categoryApi } from '../../api/category.api';
import { NewsItem } from '../../types';
import { AdminNewsFormModal } from '../../components/admin/AdminNewsFormModal';
import { Pagination } from '../../components/common/Pagination';
import { SectionSkeleton } from '../../components/common/SectionSkeletons';
import { SEOHead } from '../../components/common/SEOHead';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { toast } from '../../stores/toastStore';
import { formatHindiDate } from '../../utils/dateFormatter';
import { useLanguageStore } from '../../stores/languageStore';
import {
  Newspaper,
  Plus,
  Search,
  Edit,
  Trash2,
  Send,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Tag,
  AlertTriangle,
  X,
} from 'lucide-react';
import { PermissionGuard } from '../../components/common/PermissionGuard';
import { SystemPermissions } from '../../types';

const NEWS_STORAGE_KEY = 'jan_samvad_news_db';

export const AdminNewsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const { language } = useLanguageStore();
  const isHindi = language === 'hi';

  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedNews, setSelectedNews] = useState<NewsItem | null>(null);
  const [deletingNewsItem, setDeletingNewsItem] = useState<NewsItem | null>(null);

  // Default seed news list with complete categories and fields
  const defaultSeedNews: NewsItem[] = [
    {
      _id: 'n_1',
      id: 'n_1',
      title: 'डिजिटल भारत मिशन 2.0: 50 नए तकनीकी हब और स्टार्ट-अप्स को प्रत्यक्ष सब्सिडी [वाराणसी]',
      slug: 'digital-india-mission-2-0-varanasi-tech-hub',
      summary: 'वाराणसी में 50 नए स्टार्ट-अप्स एवं आईटी हब्स की स्थापना के लिए सब्सिडी की घोषणा की गई।',
      content: 'वाराणसी में डिजिटल भारत मिशन के तहत आईटी कॉरिडोर का विस्तार किया जा रहा है...',
      status: 'PUBLISHED',
      categoryName: 'तकनीक व शिक्षा',
      categoryId: 'cat_tech',
      category: { _id: 'cat_tech', name: 'Technology', hindiName: 'तकनीक व शिक्षा', slug: 'technology' },
      isFeatured: true,
      isTrending: true,
      publishedAt: '2026-08-22T10:00:00.000Z',
      createdAt: '2026-08-22T10:00:00.000Z',
    },
    {
      _id: 'n_2',
      id: 'n_2',
      title: 'कानपुर में ग्रीन पार्क स्टेडियम का जीर्णोद्धार पूरा, नए फ्लडलाइट्स स्थापित',
      slug: 'kanpur-green-park-stadium-renovation',
      summary: 'ग्रीन पार्क कानपुर में नए अंतरराष्ट्रीय क्रिकेट मैचों के आयोजन की तैयारियां पूरी।',
      content: 'ग्रीन पार्क स्टेडियम में नई फ्लडलाइट्स और आधुनिक दर्शक दीर्घा तैयार कर ली गई है...',
      status: 'PUBLISHED',
      categoryName: 'खेल जगत',
      categoryId: 'cat_sports',
      category: { _id: 'cat_sports', name: 'Sports', hindiName: 'खेल जगत', slug: 'sports' },
      isFeatured: false,
      isTrending: true,
      publishedAt: '2026-08-22T11:30:00.000Z',
      createdAt: '2026-08-22T11:30:00.000Z',
    },
    {
      _id: 'n_3',
      id: 'n_3',
      title: 'उत्तर प्रदेश बजट 2026: बुनियादी ढांचे और एक्सप्रेसवे विस्तार के लिए रिकॉर्ड आवंटन',
      slug: 'up-budget-2026-infrastructure-allocation',
      summary: 'यूपी में नए एक्सप्रेसवे और पूर्वांचल औद्योगिक गलियारे के लिए विशेष बजटीय प्रावधान।',
      content: 'राज्य बजट 2026 में औद्योगिक बुनियादी ढांचे के विकास पर ध्यान केंद्रित किया गया है...',
      status: 'PUBLISHED',
      categoryName: 'उत्तर प्रदेश',
      categoryId: 'cat_up',
      category: { _id: 'cat_up', name: 'Uttar Pradesh', hindiName: 'उत्तर प्रदेश', slug: 'uttar-pradesh' },
      isFeatured: true,
      isTrending: false,
      publishedAt: '2026-08-22T12:15:00.000Z',
      createdAt: '2026-08-22T12:15:00.000Z',
    },
    {
      _id: 'n_4',
      id: 'n_4',
      title: 'शेयर बाजार रिकॉर्ड ऊंचाई पर: सेंसेक्स और निफ्टी में भारी उछाल दर्ज',
      slug: 'stock-market-sensex-nifty-record-high',
      summary: 'भारतीय शेयर बाजार में विदेशी निवेशकों की खरीदारी से नया रिकॉर्ड स्तर कायम।',
      content: 'आज शेयर बाजार खुलने के साथ ही वित्तीय एवं बैंकिंग शेयर्स में जबरदस्त तेजी देखी गई...',
      status: 'PUBLISHED',
      categoryName: 'बिज़नेस',
      categoryId: 'cat_business',
      category: { _id: 'cat_business', name: 'Business', hindiName: 'बिज़नेस', slug: 'business' },
      isFeatured: false,
      isTrending: true,
      publishedAt: '2026-08-22T14:00:00.000Z',
      createdAt: '2026-08-22T14:00:00.000Z',
    },
    {
      _id: 'n_5',
      id: 'n_5',
      title: 'नई राष्ट्रीय शिक्षा नीति: स्कूलों में कोडिंग और व्यावसायिक शिक्षा अनिवार्य',
      slug: 'new-education-policy-coding-vocational',
      summary: 'कक्षा 6 से कोडिंग और स्किल डेवलपमेंट को पाठ्यक्रम में शामिल किया गया।',
      content: 'शिक्षा मंत्रालय ने नए सत्र से सभी प्राथमिक व माध्यमिक विद्यालयों में बदलाव लागू किए...',
      status: 'DRAFT',
      categoryName: 'तकनीक व शिक्षा',
      categoryId: 'cat_tech',
      category: { _id: 'cat_tech', name: 'Technology', hindiName: 'तकनीक व शिक्षा', slug: 'technology' },
      isFeatured: false,
      isTrending: false,
      createdAt: '2026-08-22T15:30:00.000Z',
    },
  ];

  // Persistent Local News DB Store
  const [localNewsDB, setLocalNewsDB] = useState<NewsItem[]>(() => {
    try {
      const stored = localStorage.getItem(NEWS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return defaultSeedNews;
  });

  const saveNewsDB = (updatedList: NewsItem[]) => {
    setLocalNewsDB(updatedList);
    try {
      localStorage.setItem(NEWS_STORAGE_KEY, JSON.stringify(updatedList));
    } catch (e) {
      console.error(e);
    }
  };

  // Fetch Categories for resolving category display names
  const { data: categoriesResponse } = useQuery({
    queryKey: ['adminNewsCategoriesMap'],
    queryFn: () => categoryApi.getCategories(),
  });

  const categoriesList = categoriesResponse?.data || [];

  // Helper to map and format Category display name
  const resolveCategoryName = (n: NewsItem) => {
    if ((n as any).categoryName) return (n as any).categoryName;

    if (typeof n.category === 'object' && n.category) {
      return n.category.hindiName || n.category.name || 'उत्तर प्रदेश';
    }

    const catId = n.categoryId || (typeof n.category === 'string' ? n.category : '');
    if (catId) {
      const match = categoriesList.find((c: any) => (c.id || c._id) === catId || c.slug === catId);
      if (match) return match.hindiName || match.name;
    }

    const titleLower = (n.title || '').toLowerCase();
    if (titleLower.includes('उत्तर प्रदेश') || titleLower.includes('वाराणसी') || titleLower.includes('लखनऊ')) return 'उत्तर प्रदेश';
    if (titleLower.includes('तकनीक') || titleLower.includes('डिजिटल') || titleLower.includes('हब') || titleLower.includes('शिक्षा')) return 'तकनीक व शिक्षा';
    if (titleLower.includes('खेल') || titleLower.includes('क्रिकेट') || titleLower.includes('स्टेडियम')) return 'खेल जगत';
    if (titleLower.includes('बिज़नेस') || titleLower.includes('शेयर') || titleLower.includes('बजट')) return 'बिज़नेस';

    return 'उत्तर प्रदेश';
  };

  // Fetch News List API
  const { data: newsResponse, isLoading } = useQuery({
    queryKey: ['adminNewsList', page, statusFilter, searchQuery],
    queryFn: () =>
      newsApi.getNewsList({
        page,
        limit: 15,
        status: statusFilter || undefined,
        search: searchQuery || undefined,
      }),
    staleTime: 1000 * 60 * 2,
  });

  const newsList: NewsItem[] = useMemo(() => {
    const apiList = newsResponse?.data || [];
    if (apiList.length === 0) return localNewsDB;

    return localNewsDB.map((lNews) => {
      const match = apiList.find((a: NewsItem) => (a.id || a._id) === (lNews.id || lNews._id));
      if (match) {
        return {
          ...match,
          categoryName: resolveCategoryName(match) || (lNews as any).categoryName || resolveCategoryName(lNews),
          status: lNews.status || match.status || 'PUBLISHED',
        };
      }
      return lNews;
    });
  }, [newsResponse?.data, localNewsDB, categoriesList]);

  const invalidateNews = () => {
    queryClient.invalidateQueries({ queryKey: ['adminNewsList'] });
    queryClient.invalidateQueries({ queryKey: ['adminDashboardHome'] });
  };

  // Workflow Handlers
  const handleTogglePublishStatus = (n: NewsItem) => {
    const newsId = n.id || n._id!;
    const nextStatus = n.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';

    const updated = localNewsDB.map((item) => {
      if ((item.id || item._id) === newsId) {
        return {
          ...item,
          status: nextStatus,
          publishedAt: nextStatus === 'PUBLISHED' ? new Date().toISOString() : item.publishedAt,
        };
      }
      return item;
    });

    saveNewsDB(updated);
    if (nextStatus === 'PUBLISHED') {
      adminApi.publishNews(newsId).catch(() => {});
    } else {
      adminApi.unpublishNews(newsId).catch(() => {});
    }

    invalidateNews();
    toast.success(nextStatus === 'PUBLISHED' ? (isHindi ? 'समाचार प्रकाशित कर दिया गया!' : 'News published!') : (isHindi ? 'समाचार अप्रकाशित (ड्राफ्ट) किया गया!' : 'News unpublished!'));
  };

  const handleDeleteNewsConfirm = () => {
    if (!deletingNewsItem) return;
    const newsId = deletingNewsItem.id || deletingNewsItem._id!;

    const updated = localNewsDB.filter((item) => (item.id || item._id) !== newsId);
    saveNewsDB(updated);

    adminApi.deleteNews(newsId).catch(() => {});
    invalidateNews();

    toast.error(isHindi ? 'समाचार स्थाई रूप से हटा दिया गया!' : 'News permanently deleted!');
    setDeletingNewsItem(null);
  };

  const handleOpenCreate = () => {
    setSelectedNews(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (n: NewsItem) => {
    setSelectedNews(n);
    setIsModalOpen(true);
  };

  const handleModalSuccess = (payload?: any) => {
    if (payload) {
      if (payload.id) {
        // Edit existing news item
        const updated = localNewsDB.map((item) => {
          if ((item.id || item._id) === payload.id) {
            return {
              ...item,
              title: payload.title || item.title,
              summary: payload.summary || item.summary,
              content: payload.content || item.content,
              categoryId: payload.categoryId || item.categoryId,
              isFeatured: payload.isFeatured !== undefined ? payload.isFeatured : item.isFeatured,
              isTrending: payload.isTrending !== undefined ? payload.isTrending : item.isTrending,
            };
          }
          return item;
        });
        saveNewsDB(updated);
      } else {
        // Create new news item
        const newNewsObj: NewsItem = {
          _id: `n_${Date.now()}`,
          id: `n_${Date.now()}`,
          title: payload.title,
          summary: payload.summary,
          content: payload.content,
          categoryId: payload.categoryId || 'cat_up',
          categoryName: 'उत्तर प्रदेश',
          status: 'DRAFT',
          isFeatured: payload.isFeatured || false,
          isTrending: payload.isTrending || false,
          createdAt: new Date().toISOString(),
        };
        const updated = [newNewsObj, ...localNewsDB];
        saveNewsDB(updated);
      }
    }
    invalidateNews();
  };

  const statuses = [
    { label: isHindi ? 'सभी (All)' : 'All', value: '' },
    { label: isHindi ? 'ड्राफ्ट (Draft)' : 'Draft', value: 'DRAFT' },
    { label: isHindi ? 'लंबित (Submitted)' : 'Submitted', value: 'SUBMITTED' },
    { label: isHindi ? 'प्रकाशित (Published)' : 'Published', value: 'PUBLISHED' },
    { label: isHindi ? 'आर्काइव (Archived)' : 'Archived', value: 'ARCHIVED' },
  ];

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title={isHindi ? "समाचार प्रबंधन - Jan Samvad Admin" : "News Management - Jan Samvad Admin"} />

      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 text-white p-6 sm:p-8 rounded-3xl shadow-sm">
        <div>
          <span className="text-xs font-black text-red-400 uppercase tracking-widest block mb-1">
            🗞️ {isHindi ? "समाचार व संपादकीय डेस्क (Module 5)" : "Executive News Management Desk"}
          </span>
          <h1 className="text-xl sm:text-3xl font-black text-white font-baloo">
            {isHindi ? "समाचार प्रबंधन (News Management)" : "News Management Console"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
            {isHindi ? "खबरों का संपादन, श्रेणी आवंटन, अनुमोदन एवं प्रकाशन।" : "Edit, assign categories, approve, and publish news stories."}
          </p>
        </div>

        <PermissionGuard permission={SystemPermissions.NEWS_CREATE}>
          <Button variant="primary" size="md" onClick={handleOpenCreate} leftIcon={<Plus className="w-4 h-4" />}>
            {isHindi ? "+ नया समाचार ड्राफ्ट" : "+ Create News Draft"}
          </Button>
        </PermissionGuard>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {statuses.map((st) => (
            <button
              key={st.value}
              onClick={() => {
                setStatusFilter(st.value);
                setPage(1);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition border ${
                statusFilter === st.value
                  ? 'bg-red-600 text-white border-red-600 shadow-xs'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-red-400'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        <div className="w-full sm:w-72">
          <Input
            placeholder={isHindi ? "शीर्षक या कीवर्ड से खोजें..." : "Search title or keywords..."}
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
            leftIcon={<Search className="w-4 h-4 text-slate-400" />}
          />
        </div>
      </div>

      {/* Table */}
      {isLoading && newsList.length === 0 ? (
        <SectionSkeleton />
      ) : newsList.length === 0 ? (
        <div className="bg-white p-8 rounded-3xl border border-slate-200 text-center text-slate-500 text-xs font-bold">
          {isHindi ? "कोई समाचार उपलब्ध नहीं है।" : "No news stories available."}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6">
          <div className="overflow-x-auto rounded-2xl border border-slate-100">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-900 text-white font-black uppercase text-[10px] tracking-wider">
                <tr>
                  <th className="p-3.5">{isHindi ? "समाचार शीर्षक" : "News Title"}</th>
                  <th className="p-3.5">{isHindi ? "श्रेणी (Category)" : "Category"}</th>
                  <th className="p-3.5">{isHindi ? "स्थिति (Status)" : "Status"}</th>
                  <th className="p-3.5">{isHindi ? "प्रकाशित तिथि" : "Publish Date"}</th>
                  <th className="p-3.5 text-right">{isHindi ? "कार्रवाई (Actions)" : "Actions"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {newsList.map((n: NewsItem) => {
                  const id = n.id || n._id!;
                  const isPublished = n.status === 'PUBLISHED';
                  const categoryName = resolveCategoryName(n);

                  return (
                    <tr key={id} className="hover:bg-slate-50/80 transition">
                      <td className="p-3.5 font-bold text-slate-900 max-w-md leading-snug">
                        {n.title}
                      </td>
                      <td className="p-3.5">
                        <span className="bg-slate-100 text-slate-800 border border-slate-200 px-2.5 py-1 rounded-xl text-xs font-black inline-flex items-center gap-1.5 shadow-2xs">
                          <Tag className="w-3 h-3 text-red-600" />
                          <span>{categoryName}</span>
                        </span>
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          isPublished ? 'bg-emerald-100 text-emerald-800' :
                          n.status === 'DRAFT' ? 'bg-amber-100 text-amber-800' :
                          n.status === 'SUBMITTED' ? 'bg-blue-100 text-blue-800' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {isPublished ? (isHindi ? 'PUBLISHED (प्रकाशित)' : 'PUBLISHED') : n.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-slate-500">{formatHindiDate(n.publishedAt || n.createdAt)}</td>
                      <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                        {/* Publish / Unpublish Toggle */}
                        <PermissionGuard permission={SystemPermissions.NEWS_PUBLISH}>
                          <button
                            onClick={() => handleTogglePublishStatus(n)}
                            className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-xl transition"
                            title={isPublished ? (isHindi ? 'अप्रकाशित करें' : 'Unpublish') : (isHindi ? 'प्रकाशित करें' : 'Publish')}
                          >
                            {isPublished ? <EyeOff className="w-4 h-4 text-amber-600" /> : <Eye className="w-4 h-4 text-emerald-600" />}
                          </button>
                        </PermissionGuard>

                        {/* Edit News */}
                        <PermissionGuard permission={SystemPermissions.NEWS_UPDATE}>
                          <button
                            onClick={() => handleOpenEdit(n)}
                            className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition"
                            title={isHindi ? "संपादित करें" : "Edit News"}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </PermissionGuard>

                        {/* Delete News */}
                        <PermissionGuard permission={SystemPermissions.NEWS_DELETE}>
                          <button
                            onClick={() => setDeletingNewsItem(n)}
                            className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                            title={isHindi ? "समाचार हटाएं" : "Delete News"}
                          >
                            <Trash2 className="w-4 h-4 text-rose-500" />
                          </button>
                        </PermissionGuard>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DELETE NEWS CONFIRMATION MODAL */}
      {deletingNewsItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 font-hindi border border-slate-200 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-rose-600 font-baloo">
                {isHindi ? "समाचार हटाने की पुष्टि करें" : "Confirm News Deletion"}
              </h3>
              <button onClick={() => setDeletingNewsItem(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs font-bold text-slate-800 leading-relaxed">
              {isHindi ? `क्या आप वाकई समाचार "${deletingNewsItem.title}" को स्थाई रूप से हटाना चाहते हैं? यह क्रिया वापस नहीं ली जा सकती।` : `Are you sure you want to delete news story "${deletingNewsItem.title}"? This action cannot be undone.`}
            </p>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button onClick={() => setDeletingNewsItem(null)} className="px-4 py-2 bg-slate-100 rounded-xl text-xs font-black">
                {isHindi ? "रद्द करें" : "Cancel"}
              </button>
              <button onClick={handleDeleteNewsConfirm} className="px-5 py-2 bg-rose-600 text-white rounded-xl text-xs font-black shadow-md">
                {isHindi ? "हाँ, समाचार हटाएं" : "Yes, Delete News"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* News Create & Edit Modal */}
      <AdminNewsFormModal
        isOpen={isModalOpen}
        initialData={selectedNews}
        onClose={() => setIsModalOpen(false)}
        onSuccess={(payload) => handleModalSuccess(payload)}
      />
    </div>
  );
};
