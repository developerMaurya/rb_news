import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { userPortalApi } from '../../api/userPortal.api';
import { toast } from '../../stores/toastStore';
import { NewsItem } from '../../types';
import { SEOHead } from '../../components/common/SEOHead';
import { NewsCard } from '../../components/news/NewsCard';
import { 
  User as UserIcon, 
  Crown, 
  CheckCircle2, 
  Sliders, 
  Bell, 
  Sparkles, 
  Tag, 
  MapPin, 
  CreditCard,
  Zap,
  Globe,
  Bookmark,
  MessageSquare,
  History,
  UserPlus,
  Settings as SettingsIcon,
  Home,
  Trash2,
  Check,
  Send,
  PlusCircle,
  AlertTriangle,
  Lock,
  Layers,
  ShieldCheck,
  Award
} from 'lucide-react';

export const UserDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, logout, setUser } = useAuthStore();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active Tab State: dashboard | saved | categories | plans | news-request | profile | history | comments | following | notifications | settings
  const activeTab = searchParams.get('tab') || 'dashboard';

  // 1. Fetch Aggregated User Dashboard Data
  const { data: dashboardRes, isLoading: isDashboardLoading, refetch: refetchDashboard } = useQuery({
    queryKey: ['userDashboardMainPayload'],
    queryFn: () => userPortalApi.getDashboard(),
  });

  const dashboardData = dashboardRes?.data || {};
  const stats = dashboardData.stats || { savedNews: 0, likedNews: 0, comments: 0, following: 0 };
  const userProfile = dashboardData.user || {};

  // Form States for Profile
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [mobile, setMobile] = useState(user?.phone || user?.phoneNumber || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Settings State
  const { data: settingsRes, refetch: refetchSettings } = useQuery({
    queryKey: ['userPortalSettings'],
    queryFn: () => userPortalApi.getSettings(),
  });
  const settingsData = settingsRes?.data || {};

  const [pushNotification, setPushNotification] = useState(true);
  const [breakingNotification, setBreakingNotification] = useState(true);

  useEffect(() => {
    if (settingsData) {
      setPushNotification(settingsData.pushNotification !== false);
      setBreakingNotification(settingsData.breakingNewsNotification !== false);
    }
  }, [settingsData]);

  // 2. Category Preferences Query
  const { data: categoriesRes, refetch: refetchCategories } = useQuery({
    queryKey: ['userCategoryPreferences', activeTab],
    queryFn: () => userPortalApi.getCategoryPreferences(),
    enabled: activeTab === 'categories' || activeTab === 'dashboard',
  });
  const allCategories = categoriesRes?.data?.categories || [];
  const [selectedCatIds, setSelectedCatIds] = useState<string[]>([]);

  useEffect(() => {
    if (categoriesRes?.data?.selectedCategoryIds) {
      setSelectedCatIds(categoriesRes.data.selectedCategoryIds);
    } else if (allCategories.length > 0) {
      const initialSelected = allCategories.filter((c: any) => c.isSelected).map((c: any) => String(c._id));
      setSelectedCatIds(initialSelected);
    }
  }, [categoriesRes]);

  const toggleCategoryCheck = (catId: string) => {
    setSelectedCatIds((prev) =>
      prev.includes(catId) ? prev.filter((id) => id !== catId) : [...prev, catId]
    );
  };

  const handleSaveCategories = async () => {
    try {
      await userPortalApi.saveCategoryPreferences(selectedCatIds);
      toast.success('पसंद की श्रेणियां सफलतापूर्वक सहेजी गईं! अब होमपेज पर केवल चुनी हुई कैटेगरी दिखेगी।');
      refetchCategories();
      refetchDashboard();
    } catch (err: any) {
      toast.error(err.message || 'कैटेगरी सहेजना विफल हुआ।');
    }
  };

  // 3. Subscription Plans Query
  const { data: plansRes, refetch: refetchPlans } = useQuery({
    queryKey: ['userSubscriptionPlans', activeTab],
    queryFn: () => userPortalApi.getPlans(),
    enabled: activeTab === 'plans' || activeTab === 'news-request' || activeTab === 'dashboard',
  });

  const availablePlans = plansRes?.data?.plans || [];
  const activeSubscription = plansRes?.data?.activeSubscription || {};

  const handlePurchasePlan = async (planId: string) => {
    try {
      await userPortalApi.purchasePlan(planId);
      toast.success('प्लैन सफलतापूर्वक एक्टिवेट हो गया है! अब आपको कोई विज्ञापन नहीं दिखेगा।');
      refetchPlans();
      refetchDashboard();
    } catch (err: any) {
      toast.error(err.message || 'प्लैन खरीदने में त्रुटि हुई।');
    }
  };

  // 4. News Requests Query & Form
  const { data: newsRequestsRes, refetch: refetchNewsRequests } = useQuery({
    queryKey: ['userNewsRequestsList', activeTab],
    queryFn: () => userPortalApi.getNewsRequests(),
    enabled: activeTab === 'news-request',
  });

  const submittedRequestsList = newsRequestsRes?.data?.requests || [];
  const requestsUsed = newsRequestsRes?.data?.requestsUsed || 0;
  const requestLimit = newsRequestsRes?.data?.requestLimit || 5;
  const remainingRequests = Math.max(0, requestLimit - requestsUsed);
  const isLimitReached = requestsUsed >= requestLimit;

  // News Request Form State
  const [reqTitle, setReqTitle] = useState('');
  const [reqCategory, setReqCategory] = useState('');
  const [reqLocation, setReqLocation] = useState('');
  const [reqShortDesc, setReqShortDesc] = useState('');
  const [reqContent, setReqContent] = useState('');
  const [reqImage, setReqImage] = useState('');
  const [isSubmittingNews, setIsSubmittingNews] = useState(false);

  const handleSubmitNewsRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLimitReached) {
      toast.error(`आपकी ${requestLimit} मुफ़्त न्यूज़ अनुरोधों की सीमा समाप्त हो चुकी है। अधिक न्यूज़ भेजने के लिए कृपया नो एड्स प्लैन खरीदें!`);
      return;
    }

    if (!reqTitle || !reqContent) {
      toast.error('कृपया न्यूज़ का शीर्षक एवं मुख्य विवरण भरें!');
      return;
    }

    setIsSubmittingNews(true);
    try {
      await userPortalApi.submitNewsRequest({
        title: reqTitle,
        category: reqCategory || 'General',
        location: reqLocation || 'General',
        shortDescription: reqShortDesc,
        content: reqContent,
        featuredImage: reqImage || 'https://picsum.photos/seed/jansamvad-user-news/800/600',
      });
      toast.success('आपकी न्यूज़ पब्लिश हेतु सफलतापूर्वक जमा कर दी गई है!');
      setReqTitle('');
      setReqCategory('');
      setReqLocation('');
      setReqShortDesc('');
      setReqContent('');
      setReqImage('');
      refetchNewsRequests();
      refetchPlans();
    } catch (err: any) {
      toast.error(err.message || 'न्यूज़ अनुरोध जमा करना विफल।');
    } finally {
      setIsSubmittingNews(false);
    }
  };

  // Saved News Query
  const { data: savedNewsRes } = useQuery({
    queryKey: ['userSavedNewsListTab', activeTab],
    queryFn: () => userPortalApi.getSavedNews(),
    enabled: activeTab === 'saved',
  });
  const savedNewsList: NewsItem[] = savedNewsRes?.data?.items || [];

  // Reading History Query
  const { data: historyRes, refetch: refetchHistory } = useQuery({
    queryKey: ['userReadingHistoryTab', activeTab],
    queryFn: () => userPortalApi.getHistory(),
    enabled: activeTab === 'history',
  });
  const historyList: NewsItem[] = historyRes?.data?.items || [];

  // Comments Query
  const { data: commentsRes, refetch: refetchComments } = useQuery({
    queryKey: ['userCommentsListTab', activeTab],
    queryFn: () => userPortalApi.getMyComments(),
    enabled: activeTab === 'comments',
  });
  const commentsList = commentsRes?.data?.items || [];

  // Following Query
  const { data: followingRes, refetch: refetchFollowing } = useQuery({
    queryKey: ['userFollowingListTab', activeTab],
    queryFn: () => userPortalApi.getFollowing(),
    enabled: activeTab === 'following',
  });
  const followingData = followingRes?.data || { categories: [], states: [], districts: [] };

  // Notifications Query
  const { data: notificationsRes } = useQuery({
    queryKey: ['userNotificationsListTab', activeTab],
    queryFn: () => userPortalApi.getNotifications(),
    enabled: activeTab === 'notifications',
  });
  const notificationsList = notificationsRes?.data?.items || [];

  const handleNavClick = (tabId: string) => {
    setSearchParams({ tab: tabId });
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const res = await userPortalApi.updateProfile({ name, email, mobile });
      if (res.success && user) {
        setUser({
          ...user,
          id: user.id || (user as any)._id || 'user_id',
          displayName: name,
          email,
          phone: mobile,
        });
        toast.success('प्रोफ़ाइल विवरण सफलतापूर्वक सहेजा गया!');
        refetchDashboard();
      }
    } catch (err: any) {
      toast.error(err.message || 'प्रोफ़ाइल सहेजना विफल।');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleRemoveBookmark = async (newsId: string) => {
    try {
      await userPortalApi.removeSavedNews(newsId);
      toast.success('खबर सहेजी गई सूची से हटा दी गई।');
      refetchDashboard();
      queryClient.invalidateQueries({ queryKey: ['userSavedNewsListTab'] });
    } catch (err: any) {
      toast.error(err.message || 'त्रुटि हुई।');
    }
  };

  const handleClearHistory = async () => {
    try {
      await userPortalApi.clearHistory();
      toast.success('पठन इतिहास साफ़ किया गया!');
      refetchHistory();
      refetchDashboard();
    } catch (err: any) {
      toast.error(err.message || 'त्रुटि हुई।');
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    try {
      await userPortalApi.deleteComment(commentId);
      toast.success('टिप्पणी हटाई गई!');
      refetchComments();
      refetchDashboard();
    } catch (err: any) {
      toast.error(err.message || 'त्रुटि हुई।');
    }
  };

  const handleSaveSettings = async () => {
    try {
      await userPortalApi.updateSettings({
        pushNotification,
        breakingNewsNotification: breakingNotification,
      });
      toast.success('सेटिंग्स सफलतापूर्वक सहेजी गईं!');
      refetchSettings();
    } catch (err: any) {
      toast.error(err.message || 'सेटिंग्स सहेजना विफल।');
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'डैशबोर्ड / माय होम', icon: Home, badge: 'Home', color: 'text-red-500' },
    { id: 'saved', label: 'सहेजी गई खबरें (Bookmark)', icon: Bookmark, badge: String(stats.savedNews || 0), color: 'text-amber-400' },
    { id: 'categories', label: 'श्रेणियां पसंद (Category Selection)', icon: Layers, badge: 'Filter', color: 'text-emerald-400' },
    { id: 'plans', label: 'नो एड्स प्लैन (No Ads Plan)', icon: Crown, badge: activeSubscription.isAdFree ? 'Pro' : 'Free', color: 'text-yellow-400' },
    { id: 'news-request', label: 'न्यूज़ अनुरोध भेजें (Send Request)', icon: Send, badge: `${requestsUsed}/${requestLimit}`, color: 'text-blue-400' },
    { id: 'profile', label: 'मेरी प्रोफ़ाइल', icon: UserIcon, badge: 'Profile', color: 'text-indigo-400' },
    { id: 'history', label: 'पठन इतिहास (History)', icon: History, badge: 'History', color: 'text-purple-400' },
    { id: 'comments', label: 'मेरी टिप्पणियां (Comments)', icon: MessageSquare, badge: String(stats.comments || 0), color: 'text-emerald-400' },
    { id: 'following', label: 'फ़ॉलोइंग (Following)', icon: UserPlus, badge: String(stats.following || 0), color: 'text-pink-400' },
    { id: 'notifications', label: 'नोटिफिकेशन्स', icon: Bell, badge: 'Alerts', color: 'text-rose-400' },
    { id: 'settings', label: 'सेटिंग्स (Settings)', icon: SettingsIcon, badge: 'Setup', color: 'text-[#cc0000]' },
  ];

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-4 font-hindi text-slate-900">
      <SEOHead title="यूज़र पर्सनल डैशबोर्ड - Jan Samvad" />

      {/* Main Split Grid Layout */}
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        {/* LEFT SIDEBAR MENU CARD */}
        <aside className="w-full lg:w-80 bg-gradient-to-b from-slate-900 via-slate-900 to-red-950 text-slate-100 rounded-3xl p-5 shadow-xl shrink-0 space-y-5 lg:sticky lg:top-24">
          {/* Top Branding Section */}
          <div className="flex items-center gap-3 pb-4 border-b border-slate-800/80">
            <div className="w-10 h-10 bg-gradient-to-tr from-red-600 to-amber-600 rounded-2xl flex items-center justify-center shadow-lg font-black text-white text-lg">
              ज
            </div>
            <div>
              <span className="text-base font-black text-white tracking-wide font-baloo block leading-tight">
                जन संवाद <span className="text-red-500">पाठक</span>
              </span>
              <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider block">
                Personal Reader Console
              </span>
            </div>
          </div>

          {/* User Status & Subscription Plan Badge */}
          <div className="p-3 bg-slate-800/60 rounded-2xl border border-slate-700/50 space-y-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-600 text-white font-black text-sm flex items-center justify-center shrink-0 shadow font-baloo">
                {userProfile.profileImage ? (
                  <img src={userProfile.profileImage} alt="Avatar" className="w-full h-full rounded-xl object-cover" />
                ) : (
                  (userProfile.name || user?.displayName || 'U')[0].toUpperCase()
                )}
              </div>
              <div className="min-w-0 flex-1">
                <h4 className="text-xs font-black text-white truncate font-baloo leading-snug">
                  {userProfile.name || user?.displayName || 'पाठक'}
                </h4>
                <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  सक्रिय पाठक (Active Reader)
                </span>
              </div>
            </div>

            {/* Plan Badge Banner */}
            <div className={`mt-2 p-2 rounded-xl border text-[11px] font-bold flex items-center justify-between ${
              activeSubscription.isAdFree 
                ? 'bg-gradient-to-r from-amber-900/60 to-yellow-900/60 border-amber-500/50 text-amber-300'
                : 'bg-slate-900/80 border-slate-700 text-slate-300'
            }`}>
              <div className="flex items-center gap-1.5">
                <Crown className={`w-3.5 h-3.5 ${activeSubscription.isAdFree ? 'text-yellow-400 fill-yellow-400 animate-bounce' : 'text-slate-400'}`} />
                <span>{activeSubscription.isAdFree ? 'नो एड्स वीआईपी (Ad-Free Active)' : 'फ्री प्लैन (5 न्यूज़ लिमिट)'}</span>
              </div>
              <button 
                onClick={() => handleNavClick('plans')}
                className="text-[10px] bg-red-600 hover:bg-red-700 text-white px-2 py-0.5 rounded-lg transition"
              >
                {activeSubscription.isAdFree ? 'देखें' : 'अपग्रेड'}
              </button>
            </div>
          </div>

          {/* Left Sidebar Nav Menu Items */}
          <nav className="space-y-1">
            <div className="px-3 py-1.5 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              यूज़र मेन्यू (Dashboard Menu)
            </div>

            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`w-full p-3 rounded-2xl text-xs font-bold transition flex items-center justify-between group ${
                    isActive
                      ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-900/50'
                      : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4 h-4 transition ${isActive ? 'text-white' : item.color}`} />
                    <span>{item.label}</span>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-extrabold ${
                    isActive ? 'bg-white/20 text-white' : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-white'
                  }`}>
                    {item.badge}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Logout Button */}
          <div className="pt-3 border-t border-slate-800/80">
            <button
              onClick={handleLogout}
              className="w-full p-3 rounded-2xl bg-slate-800/80 hover:bg-red-900/60 text-red-300 font-black text-xs transition flex items-center justify-center gap-2 border border-slate-700/60"
            >
              लॉग आउट करें (Logout)
            </button>
          </div>
        </aside>

        {/* RIGHT MAIN CONTENT AREA */}
        <main className="flex-1 w-full min-w-0 space-y-6">

          {/* TAB 1: BOOKMARK (सहेजी गई ख़बरें) */}
          {activeTab === 'saved' && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold">
                    <Bookmark className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900 font-baloo leading-tight">
                      सहेजी गई ख़बरें (Saved Bookmarks)
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">
                      आपके द्वारा सहेजी गई सभी प्रमुख खबरें एवं लेख।
                    </p>
                  </div>
                </div>
                <span className="text-xs font-black bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full border border-amber-200">
                  कुल सहेजी गई: {savedNewsList.length}
                </span>
              </div>

              {savedNewsList.length === 0 ? (
                <div className="text-center py-16 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <Bookmark className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <p className="text-sm font-bold text-slate-600 font-baloo">कोई खबर सहेजी नहीं गई है!</p>
                  <p className="text-xs text-slate-400 mt-1">खबर पढ़ते समय बुकमार्क बटन पर क्लिक करके खबरें सहेजें।</p>
                  <Link to="/" className="inline-block mt-4 text-xs font-bold text-red-600 hover:underline">
                    होमपेज पर जाएं →
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {savedNewsList.map((item) => (
                    <div key={item._id || item.id} className="relative group">
                      <NewsCard news={item} variant="standard" />
                      <button
                        onClick={() => handleRemoveBookmark(item._id || item.id)}
                        className="absolute top-2 right-2 z-10 bg-red-600 text-white p-2 rounded-xl shadow-lg opacity-90 hover:opacity-100 transition hover:scale-105"
                        title="हटाएं"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CATEGORIES SELECTION (श्रेणियां पसंद) */}
          {activeTab === 'categories' && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900 font-baloo leading-tight">
                      पसंद की श्रेणियां चुनें (Category Preferences)
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">
                      जिन श्रेणियों को आप चुनेंगे, केवल वही मेन्यू व ख़बरें आपके डैशबोर्ड पर दिखेंगी।
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleSaveCategories}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-xl text-xs font-black shadow-md transition flex items-center gap-2"
                >
                  <Check className="w-4 h-4" />
                  पसंद सहेजें (Save)
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {allCategories.map((cat: any) => {
                  const isChecked = selectedCatIds.includes(String(cat._id)) || selectedCatIds.includes(cat.slug);

                  return (
                    <label
                      key={cat._id}
                      onClick={() => toggleCategoryCheck(String(cat._id))}
                      className={`p-4 rounded-2xl border-2 transition cursor-pointer flex items-center justify-between ${
                        isChecked
                          ? 'border-emerald-500 bg-emerald-50/50 shadow-md'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{cat.icon || '🗞️'}</span>
                        <div>
                          <h4 className="text-sm font-black text-slate-900 font-baloo">
                            {cat.nameHindi || cat.name}
                          </h4>
                          <span className="text-[11px] text-slate-500 uppercase tracking-wider font-semibold">
                            {cat.slug}
                          </span>
                        </div>
                      </div>
                      <div className={`w-6 h-6 rounded-lg border flex items-center justify-center transition ${
                        isChecked ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-300 bg-white'
                      }`}>
                        {isChecked && <Check className="w-4 h-4" />}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 3: AD-FREE SUBSCRIPTION PLANS (नो एड्स प्लैन) */}
          {activeTab === 'plans' && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-yellow-100 text-yellow-600 flex items-center justify-center font-bold">
                    <Crown className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900 font-baloo leading-tight">
                      विज्ञापन-मुक्त प्लैन (Ad-Free Subscription Plans)
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">
                      कोई भी प्लैन खरीदें और पाएं 100% नो एड्स अनुभव एवं अधिक न्यूज़ पब्लिश करने की सुविधा।
                    </p>
                  </div>
                </div>
                <span className="text-xs font-black bg-emerald-50 text-emerald-700 px-3 py-1.5 rounded-full border border-emerald-200">
                  {activeSubscription.isAdFree ? 'नो एड्स एक्टिव' : 'फ्री ट्रायल चालू'}
                </span>
              </div>

              {/* Active Plan Status Banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-slate-900 to-red-950 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-lg">
                <div className="flex items-center gap-3">
                  <Award className="w-8 h-8 text-yellow-400 shrink-0" />
                  <div>
                    <h4 className="text-sm font-black font-baloo text-amber-300">
                      वर्तमान एक्टिव प्लैन: {activeSubscription.plan?.nameHindi || activeSubscription.plan?.name || 'निःशुल्क ट्रायल (Free Plan)'}
                    </h4>
                    <p className="text-xs text-slate-300 mt-0.5">
                      न्यूज़ पब्लिश सीमा: <strong>{requestsUsed} / {requestLimit}</strong> उपयोग की गई। {activeSubscription.isAdFree ? 'वेबसाइट पर कोई विज्ञापन नहीं दिखेगा।' : 'अधिक न्यूज़ पब्लिश करने के लिए प्लैन चुनें।'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Plans Pricing Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {availablePlans.map((plan: any) => {
                  const isCurrent = activeSubscription.plan?._id === plan._id;

                  return (
                    <div
                      key={plan._id}
                      className={`rounded-3xl p-5 border-2 transition relative flex flex-col justify-between ${
                        plan.price > 0
                          ? 'border-amber-400 bg-gradient-to-b from-amber-50/50 to-white shadow-md'
                          : 'border-slate-200 bg-white'
                      }`}
                    >
                      {plan.price > 0 && (
                        <span className="absolute -top-3 right-4 bg-gradient-to-r from-amber-500 to-yellow-500 text-white text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-wider shadow">
                          POPULAR
                        </span>
                      )}

                      <div className="space-y-4">
                        <div>
                          <h3 className="text-base font-black text-slate-900 font-baloo">{plan.nameHindi || plan.name}</h3>
                          <p className="text-xs text-slate-500 mt-1">{plan.durationDays} दिनों की वैधता</p>
                        </div>

                        <div className="py-2 border-y border-slate-100">
                          <span className="text-2xl font-black text-slate-900 font-baloo">
                            {plan.price === 0 ? 'मुफ़्त (Free)' : `₹${plan.price}`}
                          </span>
                          {plan.price > 0 && <span className="text-xs text-slate-500"> / प्लैन</span>}
                        </div>

                        <ul className="space-y-2 text-xs text-slate-600">
                          <li className="flex items-center gap-2">
                            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                            <span>{plan.isAdFree ? '100% विज्ञापन-मुक्त (No Ads)' : 'सामान्य विज्ञापन'}</span>
                          </li>
                          <li className="flex items-center gap-2">
                            <Send className="w-4 h-4 text-blue-600 shrink-0" />
                            <span>{plan.newsRequestLimit > 1000 ? 'असीमित' : plan.newsRequestLimit} न्यूज़ अनुरोध की सीमा</span>
                          </li>
                          {plan.features?.map((f: string, idx: number) => (
                            <li key={idx} className="flex items-center gap-2">
                              <CheckCircle2 className="w-4 h-4 text-amber-500 shrink-0" />
                              <span>{f}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        disabled={isCurrent}
                        onClick={() => handlePurchasePlan(plan._id)}
                        className={`mt-6 w-full py-2.5 rounded-xl font-black text-xs transition ${
                          isCurrent
                            ? 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            : 'bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-700 hover:to-rose-700 text-white shadow-md'
                        }`}
                      >
                        {isCurrent ? 'सक्रिय प्लैन (Active)' : plan.price === 0 ? 'ट्रायल सक्रिय करें' : 'प्लैन खरीदें'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* TAB 4: SEND NEWS REQUEST (न्यूज़ अनुरोध भेजें) */}
          {activeTab === 'news-request' && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                    <Send className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-slate-900 font-baloo leading-tight">
                      न्यूज़ अनुरोध भेजें (Send News Request)
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">
                      अपनी खबर जन संवाद संपादक टीम को पब्लिश करने हेतु भेजें।
                    </p>
                  </div>
                </div>
                <span className={`text-xs font-black px-3 py-1.5 rounded-full border ${
                  isLimitReached
                    ? 'bg-red-50 text-red-700 border-red-200'
                    : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                }`}>
                  सीमा: {requestsUsed} / {requestLimit} उपयोग की गई
                </span>
              </div>

              {/* Limit Alert Box */}
              {isLimitReached && (
                <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 flex items-center gap-3">
                  <AlertTriangle className="w-6 h-6 text-red-600 shrink-0" />
                  <div className="text-xs font-bold">
                    आपकी {requestLimit} निःशुल्क न्यूज़ अनुरोधों की सीमा समाप्त हो चुकी है। अधिक न्यूज़ पब्लिश करने के लिए कृपया नो एड्स प्लैन खरीदें!
                    <button
                      onClick={() => handleNavClick('plans')}
                      className="ml-3 underline text-red-700 font-black hover:text-red-900"
                    >
                      प्लैन देखें →
                    </button>
                  </div>
                </div>
              )}

              {/* News Request Form */}
              <form onSubmit={handleSubmitNewsRequest} className="space-y-4 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                <h3 className="text-sm font-black text-slate-900 font-baloo flex items-center gap-2">
                  <PlusCircle className="w-4 h-4 text-blue-600" />
                  नया न्यूज़ अनुरोध जमा करें
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-black text-slate-700 block mb-1">खबर का शीर्षक (News Title) *</label>
                    <input
                      type="text"
                      disabled={isLimitReached}
                      value={reqTitle}
                      onChange={(e) => setReqTitle(e.target.value)}
                      placeholder="खबर का मुख्य शीर्षक लिखें..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-100"
                      required
                    />
                  </div>

                  <div>
                    <label className="text-xs font-black text-slate-700 block mb-1">कैटेगरी (Category)</label>
                    <input
                      type="text"
                      disabled={isLimitReached}
                      value={reqCategory}
                      onChange={(e) => setReqCategory(e.target.value)}
                      placeholder="उदा. राजनीति, खेल, टेक्नोलॉजी..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-black text-slate-700 block mb-1">स्थान / शहर (Location)</label>
                    <input
                      type="text"
                      disabled={isLimitReached}
                      value={reqLocation}
                      onChange={(e) => setReqLocation(e.target.value)}
                      placeholder="उदा. वाराणसी, लखनऊ, दिल्ली..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-100"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-black text-slate-700 block mb-1">मुख्य तस्वीर URL (Image URL)</label>
                    <input
                      type="text"
                      disabled={isLimitReached}
                      value={reqImage}
                      onChange={(e) => setReqImage(e.target.value)}
                      placeholder="https://..."
                      className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-black text-slate-700 block mb-1">संक्षिप्त विवरण (Short Summary)</label>
                  <input
                    type="text"
                    disabled={isLimitReached}
                    value={reqShortDesc}
                    onChange={(e) => setReqShortDesc(e.target.value)}
                    placeholder="खबर का 1-2 पंक्तियों में सारांश..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-100"
                  />
                </div>

                <div>
                  <label className="text-xs font-black text-slate-700 block mb-1">विस्तृत विवरण (Full Content) *</label>
                  <textarea
                    rows={4}
                    disabled={isLimitReached}
                    value={reqContent}
                    onChange={(e) => setReqContent(e.target.value)}
                    placeholder="खबर का पूरा विवरण यहाँ लिखें..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-100"
                    required
                  />
                </div>

                <button
                  type="submit"
                  disabled={isLimitReached || isSubmittingNews}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-black px-6 py-2.5 rounded-xl text-xs shadow-md transition flex items-center gap-2 disabled:bg-slate-300"
                >
                  <Send className="w-4 h-4" />
                  {isSubmittingNews ? 'भेज रहे हैं...' : 'अनुरोध जमा करें (Submit)'}
                </button>
              </form>

              {/* Submitted News List */}
              <div className="space-y-3 pt-4">
                <h3 className="text-sm font-black text-slate-900 font-baloo">
                  आपके द्वारा भेजे गए पिछले अनुरोध ({submittedRequestsList.length})
                </h3>

                {submittedRequestsList.length === 0 ? (
                  <p className="text-xs text-slate-500 italic bg-slate-50 p-4 rounded-xl text-center">
                    आपने अभी तक कोई न्यूज़ अनुरोध नहीं भेजा है।
                  </p>
                ) : (
                  <div className="space-y-2">
                    {submittedRequestsList.map((reqItem: any) => (
                      <div key={reqItem._id} className="p-3 rounded-2xl border border-slate-200 bg-white flex items-center justify-between">
                        <div>
                          <h4 className="text-xs font-black text-slate-900 font-baloo">{reqItem.title}</h4>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            कैटेगरी: {reqItem.category} | स्थान: {reqItem.location} | दिनांक: {new Date(reqItem.createdAt).toLocaleDateString('hi-IN')}
                          </p>
                        </div>
                        <span className={`text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider ${
                          reqItem.status === 'APPROVED'
                            ? 'bg-emerald-100 text-emerald-800'
                            : reqItem.status === 'REJECTED'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {reqItem.status === 'APPROVED' ? 'स्वीकृत' : reqItem.status === 'REJECTED' ? 'अस्वीकृत' : 'प्रतीक्षारत'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: DEFAULT DASHBOARD / MY HOME */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              {/* Top Banner & Stats Cards */}
              <div className="bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 rounded-3xl p-6 text-white shadow-lg flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <h1 className="text-2xl font-black font-baloo leading-tight">
                    नमस्ते, {userProfile.name || user?.displayName || 'पाठक'}! 👋
                  </h1>
                  <p className="text-xs text-white/90 font-medium mt-1">
                    जन संवाद पर आपका स्वागत है। आपकी व्यक्तिगत खबरें एवं पसंदीदा सामग्री यहाँ उपलब्ध है।
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleNavClick('plans')}
                    className="bg-white text-red-600 hover:bg-slate-100 px-4 py-2 rounded-xl text-xs font-black shadow transition flex items-center gap-1.5"
                  >
                    <Crown className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    नो एड्स प्लैन
                  </button>
                  <button
                    onClick={() => handleNavClick('categories')}
                    className="bg-red-950/60 hover:bg-red-950 text-white px-4 py-2 rounded-xl text-xs font-black shadow transition flex items-center gap-1.5"
                  >
                    <Layers className="w-4 h-4" />
                    कैटेगरी फ़िल्टर
                  </button>
                </div>
              </div>

              {/* Overview Quick Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div 
                  onClick={() => handleNavClick('saved')}
                  className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold mb-2">
                    <Bookmark className="w-4 h-4" />
                  </div>
                  <span className="text-xl font-black text-slate-900 font-baloo block">{stats.savedNews || 0}</span>
                  <span className="text-xs font-bold text-slate-500">सहेजी गई ख़बरें</span>
                </div>

                <div 
                  onClick={() => handleNavClick('comments')}
                  className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold mb-2">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <span className="text-xl font-black text-slate-900 font-baloo block">{stats.comments || 0}</span>
                  <span className="text-xs font-bold text-slate-500">कुल टिप्पणियां</span>
                </div>

                <div 
                  onClick={() => handleNavClick('news-request')}
                  className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center font-bold mb-2">
                    <Send className="w-4 h-4" />
                  </div>
                  <span className="text-xl font-black text-slate-900 font-baloo block">{requestsUsed} / {requestLimit}</span>
                  <span className="text-xs font-bold text-slate-500">न्यूज़ अनुरोध</span>
                </div>

                <div 
                  onClick={() => handleNavClick('plans')}
                  className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition cursor-pointer"
                >
                  <div className="w-8 h-8 rounded-xl bg-yellow-100 text-yellow-600 flex items-center justify-center font-bold mb-2">
                    <Crown className="w-4 h-4" />
                  </div>
                  <span className="text-xs font-black text-slate-900 font-baloo block mt-1">
                    {activeSubscription.isAdFree ? 'नो एड्स प्रो' : 'निःशुल्क प्लैन'}
                  </span>
                  <span className="text-[10px] font-bold text-slate-500">सब्सक्रिप्शन स्थिति</span>
                </div>
              </div>

              {/* Recommended & Saved Preview Grid */}
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-black text-slate-900 font-baloo">
                    आपके लिए अनुशंसित ख़बरें (Recommended for You)
                  </h3>
                  <Link to="/" className="text-xs font-bold text-red-600 hover:underline">
                    सभी देखें →
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {(dashboardData.recommendedNews || dashboardData.latestNews || []).slice(0, 3).map((item: NewsItem) => (
                    <NewsCard key={item._id || item.id} news={item} variant="standard" />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: PROFILE */}
          {activeTab === 'profile' && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
              <h2 className="text-xl font-black text-slate-900 font-baloo">मेरी प्रोफ़ाइल (My Profile)</h2>
              <form onSubmit={handleSaveProfile} className="space-y-4 max-w-lg">
                <div>
                  <label className="text-xs font-black text-slate-700 block mb-1">नाम (Display Name)</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-black text-slate-700 block mb-1">ईमेल (Email Address)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-black text-slate-700 block mb-1">मोबाइल नंबर (Phone Number)</label>
                  <input
                    type="text"
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:ring-2 focus:ring-red-500 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="bg-red-600 hover:bg-red-700 text-white font-black px-5 py-2 rounded-xl text-xs shadow transition"
                >
                  {isSavingProfile ? 'सहेज रहे हैं...' : 'प्रोफ़ाइल सहेजें (Save)'}
                </button>
              </form>
            </div>
          )}

          {/* TAB 7: READING HISTORY */}
          {activeTab === 'history' && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-slate-900 font-baloo">पठन इतिहास (Reading History)</h2>
                <button
                  onClick={handleClearHistory}
                  className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-black px-3 py-1.5 rounded-xl transition"
                >
                  इतिहास साफ़ करें (Clear All)
                </button>
              </div>
              {historyList.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">कोई हालिया इतिहास नहीं है।</p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {historyList.map((item) => (
                    <NewsCard key={item._id || item.id} news={item} variant="standard" />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 8: COMMENTS */}
          {activeTab === 'comments' && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
              <h2 className="text-xl font-black text-slate-900 font-baloo">मेरी टिप्पणियां (My Comments)</h2>
              {commentsList.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">आपने अभी तक कोई टिप्पणी नहीं की है।</p>
              ) : (
                <div className="space-y-3">
                  {commentsList.map((c: any) => (
                    <div key={c._id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex justify-between items-start">
                      <div>
                        <p className="text-xs font-bold text-slate-800 font-baloo">{c.comment || c.content}</p>
                        <span className="text-[10px] text-slate-400 block mt-1">
                          दिनांक: {new Date(c.createdAt).toLocaleDateString('hi-IN')}
                        </span>
                      </div>
                      <button
                        onClick={() => handleDeleteComment(c._id)}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="हटाएं"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 9: FOLLOWING */}
          {activeTab === 'following' && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
              <h2 className="text-xl font-black text-slate-900 font-baloo">मेरी फ़ॉलोइंग (My Following)</h2>
              <p className="text-xs text-slate-500">आपके द्वारा फ़ॉलो की जाने वाली श्रेणियां व राज्य।</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(followingData.categories || []).map((cat: any) => (
                  <div key={cat._id} className="p-3 rounded-2xl border border-slate-200 flex justify-between items-center">
                    <span className="text-xs font-black font-baloo">{cat.nameHindi || cat.name}</span>
                    <button
                      onClick={() => userPortalApi.unfollow('category', cat._id).then(() => refetchFollowing())}
                      className="text-[10px] bg-red-100 text-red-700 font-black px-2.5 py-1 rounded-lg"
                    >
                      अनफ़ॉलो
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 10: NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
              <h2 className="text-xl font-black text-slate-900 font-baloo">नोटिफिकेशन्स (Notifications)</h2>
              {notificationsList.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">कोई नया नोटिफिकेशन्स नहीं है।</p>
              ) : (
                <div className="space-y-2">
                  {notificationsList.map((n: any) => (
                    <div key={n._id} className="p-3 rounded-2xl border border-slate-100 bg-slate-50 text-xs font-bold">
                      {n.title || n.message}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 11: SETTINGS */}
          {activeTab === 'settings' && (
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-6">
              <h2 className="text-xl font-black text-slate-900 font-baloo">सेटिंग्स (Settings)</h2>
              <div className="space-y-4 max-w-md">
                <label className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 cursor-pointer">
                  <span className="text-xs font-bold text-slate-800">पुश नोटिफिकेशन्स चालू रखें</span>
                  <input
                    type="checkbox"
                    checked={pushNotification}
                    onChange={(e) => setPushNotification(e.target.checked)}
                    className="w-4 h-4 accent-red-600"
                  />
                </label>
                <label className="flex items-center justify-between p-3 rounded-2xl border border-slate-200 cursor-pointer">
                  <span className="text-xs font-bold text-slate-800">ब्रेकिंग न्यूज़ अलर्ट प्राप्त करें</span>
                  <input
                    type="checkbox"
                    checked={breakingNotification}
                    onChange={(e) => setBreakingNotification(e.target.checked)}
                    className="w-4 h-4 accent-red-600"
                  />
                </label>
                <button
                  onClick={handleSaveSettings}
                  className="bg-red-600 hover:bg-red-700 text-white font-black px-5 py-2 rounded-xl text-xs shadow transition"
                >
                  सेटिंग्स सहेजें (Save Settings)
                </button>
              </div>
            </div>
          )}

        </main>
      </div>
    </div>
  );
};
