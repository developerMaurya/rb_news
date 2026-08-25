import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationApi } from '../../api/notification.api';
import { categoryApi } from '../../api/category.api';
import { locationApi } from '../../api/location.api';
import { toast } from '../../stores/toastStore';
import { NotificationItem } from '../../types';
import {
  Bell,
  Send,
  Sparkles,
  CheckCheck,
  Trash2,
  Filter,
  Search,
  Users,
  Globe,
  Tag,
  MapPin,
  Clock,
  Layers,
  AlertTriangle,
  Inbox,
  Smartphone,
  Eye,
  CheckCircle2,
} from 'lucide-react';

export const AdminNotificationsPage: React.FC = () => {
  const queryClient = useQueryClient();

  // Tab State: 'list' | 'send'
  const [activeTab, setActiveTab] = useState<'list' | 'send'>('list');

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'UNREAD' | 'READ'>('ALL');

  // Send Notification Form State
  const [formState, setFormState] = useState({
    title: '',
    body: '',
    type: 'SYSTEM',
    audience: 'ALL_USERS',
    category: '',
    state: '',
    district: '',
    userIds: '',
    route: '/news',
  });

  // Fetch Category List for Audience targeting
  const { data: categoryData } = useQuery({
    queryKey: ['categoriesForNotif'],
    queryFn: () => categoryApi.getCategories(),
  });
  const categories = categoryData?.data || [];

  // Fetch States List
  const { data: stateData } = useQuery({
    queryKey: ['statesForNotif'],
    queryFn: () => locationApi.getStates(),
  });
  const states = stateData?.data || [];

  // Fetch Notifications List
  const { data: notificationRes, isLoading, refetch } = useQuery({
    queryKey: ['adminNotificationsList'],
    queryFn: () => notificationApi.getNotifications({ limit: 100 }),
  });

  const notificationsList: NotificationItem[] = useMemo(() => {
    if (Array.isArray(notificationRes?.data)) return notificationRes.data;
    if (Array.isArray((notificationRes as any)?.notifications)) return (notificationRes as any).notifications;
    return (notificationRes?.data as any)?.notifications || [];
  }, [notificationRes]);

  // Unread Count
  const unreadCount = useMemo(() => {
    return notificationsList.filter((n) => !n.isRead).length;
  }, [notificationsList]);

  // Filtered Notifications
  const filteredNotifications = useMemo(() => {
    return notificationsList.filter((item) => {
      const matchStatus =
        statusFilter === 'ALL'
          ? true
          : statusFilter === 'UNREAD'
          ? !item.isRead
          : item.isRead;

      const matchSearch =
        searchTerm.trim() === '' ||
        item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.body?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.type?.toLowerCase().includes(searchTerm.toLowerCase());

      return matchStatus && matchSearch;
    });
  }, [notificationsList, statusFilter, searchTerm]);

  // Send Notification Mutation
  const sendMutation = useMutation({
    mutationFn: (payload: any) => notificationApi.sendNotification(payload),
    onSuccess: () => {
      toast.success('📢 नया नोटिफिकेशन सफलतापूर्वक भेजा गया व डेटाबेस में रिकॉर्ड हो गया!');
      setFormState({
        title: '',
        body: '',
        type: 'SYSTEM',
        audience: 'ALL_USERS',
        category: '',
        state: '',
        district: '',
        userIds: '',
        route: '/news',
      });
      queryClient.invalidateQueries({ queryKey: ['adminNotificationsList'] });
      queryClient.invalidateQueries({ queryKey: ['reporterUnreadCount'] });
      setActiveTab('list');
    },
    onError: (err: any) => {
      toast.error(err?.message || 'नोटिफिकेशन भेजने में समस्या आई।');
    },
  });

  // Mark Single Notification as Read
  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationApi.markAsRead(id),
    onSuccess: () => {
      toast.success('नोटिफिकेशन पठित (Read) मार्क किया गया।');
      refetch();
    },
  });

  // Mark All Notifications as Read
  const markAllReadMutation = useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => {
      toast.success('सभी नोटिफिकेशन्स पठित मार्क किए गए।');
      refetch();
    },
  });

  // Delete Notification
  const deleteMutation = useMutation({
    mutationFn: (id: string) => notificationApi.deleteNotification(id),
    onSuccess: () => {
      toast.success('नोटिफिकेशन हटाया गया।');
      refetch();
    },
  });

  const handleSendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.title.trim() || !formState.body.trim()) {
      toast.error('कृपया टाइटल और विवरण दोनों भरें!');
      return;
    }

    const payload: any = {
      title: formState.title.trim(),
      body: formState.body.trim(),
      type: formState.type,
      audience: formState.audience,
      deepLink: { route: formState.route || '/news' },
    };

    if (formState.audience === 'CATEGORY' && formState.category) payload.category = formState.category;
    if (formState.audience === 'STATE' && formState.state) payload.state = formState.state;
    if (formState.audience === 'DISTRICT' && formState.district) payload.district = formState.district;
    if (formState.audience === 'SPECIFIC_USERS' && formState.userIds) {
      payload.userIds = formState.userIds.split(',').map((id) => id.trim()).filter(Boolean);
    }

    sendMutation.mutate(payload);
  };

  return (
    <div className="space-y-6 font-hindi">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-red-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl border border-red-900/40 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-red-600 to-rose-600 flex items-center justify-center text-white shadow-lg">
              <Bell className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-2xl font-black font-baloo tracking-wide">
                नोटिफिकेशन सेंटर (Notifications Hub)
              </h1>
              <p className="text-xs text-red-300 font-medium">
                पुश नोटिफिकेशन्स ब्रॉडकास्ट करें, ऑडियंस टारगेट करें व सभी अलर्ट्स की निगरानी करें।
              </p>
            </div>
          </div>
        </div>

        {/* Header Quick Stats */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-800/80 border border-slate-700 px-4 py-2.5 rounded-2xl text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">कुल नोटिफिकेशन्स</span>
            <span className="text-lg font-black text-amber-400 font-mono">{notificationsList.length}</span>
          </div>
          <div className="bg-slate-800/80 border border-slate-700 px-4 py-2.5 rounded-2xl text-center">
            <span className="text-[10px] text-slate-400 font-bold uppercase block">अपठित (Unread)</span>
            <span className="text-lg font-black text-red-400 font-mono">{unreadCount}</span>
          </div>
          <button
            onClick={() => setActiveTab(activeTab === 'list' ? 'send' : 'list')}
            className="px-5 py-3 rounded-2xl text-xs font-black bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white shadow-lg shadow-red-900/40 flex items-center gap-2 transition"
          >
            {activeTab === 'list' ? (
              <>
                <Send className="w-4 h-4" />
                <span>+ नया नोटिफिकेशन भेजें</span>
              </>
            ) : (
              <>
                <Layers className="w-4 h-4" />
                <span>नोटिफिकेशन लिस्ट देखें</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* TAB NAVIGATION */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('list')}
          className={`px-5 py-2.5 rounded-2xl text-xs font-black transition flex items-center gap-2 ${
            activeTab === 'list'
              ? 'bg-slate-900 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Inbox className="w-4 h-4 text-red-500" />
          <span>नोटिफिकेशन रिकॉर्ड्स ({notificationsList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('send')}
          className={`px-5 py-2.5 rounded-2xl text-xs font-black transition flex items-center gap-2 ${
            activeTab === 'send'
              ? 'bg-slate-900 text-white shadow-md'
              : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Send className="w-4 h-4 text-amber-500" />
          <span>पुश नोटिफिकेशन ब्रॉडकास्ट करें (Broadcast)</span>
        </button>
      </div>

      {/* TAB 1: NOTIFICATION HISTORY LIST */}
      {activeTab === 'list' && (
        <div className="space-y-4">
          {/* Controls Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="नोटिफिकेशन टाइटल या विवरण में खोजें..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            {/* Filter Tabs & Actions */}
            <div className="flex items-center gap-2 w-full md:w-auto justify-between md:justify-end">
              <div className="flex bg-slate-100 p-1 rounded-xl text-xs font-bold border border-slate-200">
                <button
                  onClick={() => setStatusFilter('ALL')}
                  className={`px-3 py-1 rounded-lg transition ${
                    statusFilter === 'ALL' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  सभी ({notificationsList.length})
                </button>
                <button
                  onClick={() => setStatusFilter('UNREAD')}
                  className={`px-3 py-1 rounded-lg transition ${
                    statusFilter === 'UNREAD' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  अपठित ({unreadCount})
                </button>
                <button
                  onClick={() => setStatusFilter('READ')}
                  className={`px-3 py-1 rounded-lg transition ${
                    statusFilter === 'READ' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  पठित ({notificationsList.length - unreadCount})
                </button>
              </div>

              {unreadCount > 0 && (
                <button
                  onClick={() => markAllReadMutation.mutate()}
                  disabled={markAllReadMutation.isPending}
                  className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>सभी पठित मार्क करें</span>
                </button>
              )}
            </div>
          </div>

          {/* List Content */}
          {isLoading ? (
            <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-3">
              <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
              <p className="text-xs font-bold text-slate-500">डेटाबेस से नोटिफिकेशन्स लोड हो रहे हैं...</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-3">
              <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-400 mx-auto">
                <Bell className="w-7 h-7" />
              </div>
              <h3 className="text-base font-black text-slate-800">कोई नोटिफिकेशन नहीं मिला।</h3>
              <p className="text-xs text-slate-500">
                {searchTerm ? 'आपके खोज शब्द से मेल खाता कोई आइटम नहीं मिला।' : 'अभी कोई नोटिफिकेशन उपलब्ध नहीं है।'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredNotifications.map((item: NotificationItem) => (
                <div
                  key={item._id || item.id}
                  className={`bg-white p-5 rounded-2xl border transition duration-200 flex items-start justify-between gap-4 shadow-xs ${
                    !item.isRead ? 'border-red-300 bg-gradient-to-r from-red-50/40 via-white to-white' : 'border-slate-200'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    {/* Icon Badge based on Type */}
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
                        item.type === 'BREAKING_NEWS'
                          ? 'bg-red-600 text-white'
                          : item.type === 'NEWS_PUBLISHED'
                          ? 'bg-emerald-600 text-white'
                          : item.type === 'NEWS_APPROVED'
                          ? 'bg-blue-600 text-white'
                          : 'bg-amber-500 text-white'
                      }`}
                    >
                      <Bell className="w-5 h-5" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-black text-slate-900 leading-tight">
                          {item.title}
                        </h4>
                        {!item.isRead && (
                          <span className="bg-red-600 text-white text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-wider animate-pulse">
                            New
                          </span>
                        )}
                        <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-0.5 rounded-md border border-slate-200">
                          {item.type || 'SYSTEM'}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        {item.body}
                      </p>

                      <div className="flex items-center gap-4 text-[10px] font-bold text-slate-400 pt-1">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {item.createdAt ? new Date(item.createdAt).toLocaleString('hi-IN') : 'हाल ही में'}
                        </span>
                        {item.status && (
                          <span className="text-emerald-600 flex items-center gap-1 font-bold">
                            <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                            {item.status}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    {!item.isRead && (
                      <button
                        onClick={() => markReadMutation.mutate(item._id || item.id)}
                        disabled={markReadMutation.isPending}
                        className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition text-xs font-bold flex items-center gap-1"
                        title="पठित (Read) मार्क करें"
                      >
                        <CheckCheck className="w-4 h-4 text-emerald-600" />
                      </button>
                    )}

                    <button
                      onClick={() => {
                        if (window.confirm('क्या आप इस नोटिफिकेशन को हटाना चाहते हैं?')) {
                          deleteMutation.mutate(item._id || item.id);
                        }
                      }}
                      className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl transition"
                      title="हटाएं (Delete)"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: BROADCAST SEND FORM */}
      {activeTab === 'send' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Side */}
          <div className="lg:col-span-2 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-lg font-black text-slate-900 font-baloo flex items-center gap-2">
                <Send className="w-5 h-5 text-red-600" />
                <span>नया नोटिफिकेशन ब्रॉडकास्ट करें (Create Notification)</span>
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-1">
                सभी पंजीकृत उपयोगकर्ताओं (Registered Users) व उपकरणों को पुश नोटिफिकेशन भेजें।
              </p>
            </div>

            <form onSubmit={handleSendSubmit} className="space-y-5">
              {/* Title */}
              <div>
                <label className="block text-xs font-black text-slate-800 uppercase tracking-wider mb-2">
                  नोटिफिकेशन शीर्षक (Title) <span className="text-red-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="उदा: 🚨 लखनऊ स्मार्ट सिटी परियोजना का उद्घाटन"
                  value={formState.title}
                  onChange={(e) => setFormState({ ...formState, title: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              {/* Body */}
              <div>
                <label className="block text-xs font-black text-slate-800 uppercase tracking-wider mb-2">
                  नोटिफिकेशन विवरण (Body Message) <span className="text-red-600">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="नोटिफिकेशन का पूरा विवरण यहाँ लिखें..."
                  value={formState.body}
                  onChange={(e) => setFormState({ ...formState, body: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Type Selection */}
                <div>
                  <label className="block text-xs font-black text-slate-800 uppercase tracking-wider mb-2">
                    नोटिफिकेशन प्रकार (Notification Type)
                  </label>
                  <select
                    value={formState.type}
                    onChange={(e) => setFormState({ ...formState, type: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="BREAKING_NEWS">🚨 ब्रेकिंग न्यूज़ (Breaking News)</option>
                    <option value="NEWS_PUBLISHED">📰 ताज़ा खबर (News Published)</option>
                    <option value="LIVE_BLOG">🔴 लाइव ब्लॉग (Live Blog)</option>
                    <option value="SYSTEM">⚙️ सिस्टम अलर्ट (System Alert)</option>
                    <option value="CUSTOM">📢 कस्टम ब्रॉडकास्ट (Custom Message)</option>
                  </select>
                </div>

                {/* Target Audience */}
                <div>
                  <label className="block text-xs font-black text-slate-800 uppercase tracking-wider mb-2">
                    टारगेट ऑडियंस (Target Audience)
                  </label>
                  <select
                    value={formState.audience}
                    onChange={(e) => setFormState({ ...formState, audience: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="ALL_USERS">🌐 सभी उपयोगकर्ता (All Users)</option>
                    <option value="REGISTERED_USERS">👤 केवल पंजीकृत यूज़र (Registered Only)</option>
                    <option value="CATEGORY">🏷️ श्रेणी अनुसार (Category Subscribers)</option>
                    <option value="STATE">📍 राज्य अनुसार (State Specific)</option>
                    <option value="SPECIFIC_USERS">🎯 विशिष्ट यूज़र ID (Specific User IDs)</option>
                  </select>
                </div>
              </div>

              {/* Conditional Target Parameters */}
              {formState.audience === 'CATEGORY' && (
                <div>
                  <label className="block text-xs font-black text-slate-800 uppercase tracking-wider mb-2">
                    श्रेणी चुनें (Select Subscribed Category)
                  </label>
                  <select
                    value={formState.category}
                    onChange={(e) => setFormState({ ...formState, category: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="">-- श्रेणी चुनें --</option>
                    {categories.map((cat: any) => (
                      <option key={cat._id} value={cat._id || cat.slug}>
                        {cat.nameHindi || cat.name} ({cat.slug})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {formState.audience === 'STATE' && (
                <div>
                  <label className="block text-xs font-black text-slate-800 uppercase tracking-wider mb-2">
                    राज्य चुनें (Select State)
                  </label>
                  <select
                    value={formState.state}
                    onChange={(e) => setFormState({ ...formState, state: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500"
                  >
                    <option value="">-- राज्य चुनें --</option>
                    {states.map((st: any) => (
                      <option key={st._id || st.code} value={st.name || st.nameHindi}>
                        {st.nameHindi || st.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {formState.audience === 'SPECIFIC_USERS' && (
                <div>
                  <label className="block text-xs font-black text-slate-800 uppercase tracking-wider mb-2">
                    यूज़र IDs (Comma Separated User IDs)
                  </label>
                  <input
                    type="text"
                    placeholder="65a123..., 65b456..."
                    value={formState.userIds}
                    onChange={(e) => setFormState({ ...formState, userIds: e.target.value })}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500"
                  />
                </div>
              )}

              {/* Action Route */}
              <div>
                <label className="block text-xs font-black text-slate-800 uppercase tracking-wider mb-2">
                  क्लिक करने पर खुलने वाला लिंक/रूट (Action DeepLink Route)
                </label>
                <input
                  type="text"
                  placeholder="/news या /breaking-news या /category/politics"
                  value={formState.route}
                  onChange={(e) => setFormState({ ...formState, route: e.target.value })}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={sendMutation.isPending}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 text-white font-black text-sm tracking-wider shadow-lg shadow-red-900/40 flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                {sendMutation.isPending ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>ब्रॉडकास्ट नोटिफिकेशन भेजें (Send Broadcast)</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Live Mobile Notification Preview */}
          <div className="space-y-6">
            <div className="bg-slate-900 text-white p-6 rounded-3xl shadow-xl border border-slate-800 space-y-4">
              <h3 className="text-xs font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-amber-400" />
                <span>लाइव मोबाइल प्रिव्यू (Mobile Preview)</span>
              </h3>

              {/* Mock Mobile Push Card */}
              <div className="bg-slate-800/90 border border-slate-700/80 rounded-2xl p-4 space-y-2 shadow-2xl">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-red-600 flex items-center justify-center text-white text-[10px] font-black">
                      ज
                    </div>
                    <span className="text-[11px] font-bold text-slate-200">जन संवाद न्यूज़</span>
                  </div>
                  <span className="text-[9px] text-slate-400 font-mono">अभी (Now)</span>
                </div>

                <div className="space-y-1 pt-1">
                  <h4 className="text-xs font-black text-white leading-tight">
                    {formState.title || 'शीर्षक यहाँ दिखाई देगा...'}
                  </h4>
                  <p className="text-[11px] text-slate-300 font-medium leading-normal">
                    {formState.body || 'नोटिफिकेशन का संदेश यहाँ प्रदर्शित होगा...'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
