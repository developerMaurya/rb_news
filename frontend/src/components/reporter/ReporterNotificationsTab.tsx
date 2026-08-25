import React, { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Bell, 
  CheckCheck, 
  MessageSquare, 
  Smartphone, 
  Check, 
  Search 
} from 'lucide-react';
import { notificationApi } from '../../api/notification.api';
import { NotificationItem } from '../../types';

export const ReporterNotificationsTab: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeFilter, setActiveFilter] = useState<'ALL' | 'UNREAD'>('ALL');
  const [whatsappEnabled, setWhatsappEnabled] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Fetch Notifications
  const { data: notificationData, isLoading } = useQuery({
    queryKey: ['reporterNotificationsList'],
    queryFn: () => notificationApi.getNotifications({ limit: 50 }),
  });

  const notificationsList: NotificationItem[] = useMemo(() => {
    if (Array.isArray(notificationData?.data)) return notificationData.data;
    if (Array.isArray((notificationData as any)?.notifications)) return (notificationData as any).notifications;
    return (notificationData?.data as any)?.notifications || [];
  }, [notificationData]);

  // Filter list by status & search term
  const filteredList = useMemo(() => {
    return notificationsList.filter((item) => {
      if (activeFilter === 'UNREAD' && item.isRead) {
        return false;
      }
      if (searchTerm) {
        const matchTitle = item.title?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchBody = (item.message || item.body || '')?.toLowerCase().includes(searchTerm.toLowerCase());
        if (!matchTitle && !matchBody) return false;
      }
      return true;
    });
  }, [notificationsList, activeFilter, searchTerm]);

  // Mark all read mutation
  const markAllMutation = useMutation({
    mutationFn: () => notificationApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reporterNotificationsList'] });
      queryClient.invalidateQueries({ queryKey: ['reporterUnreadCount'] });
    },
  });

  // Mark single read mutation
  const markSingleMutation = useMutation({
    mutationFn: (id: string) => notificationApi.markAsRead(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reporterNotificationsList'] });
      queryClient.invalidateQueries({ queryKey: ['reporterUnreadCount'] });
    },
  });

  const unreadCount = notificationsList.filter((item) => !item.isRead).length;

  return (
    <div className="space-y-6">
      {/* Top Banner: Master Notification & WhatsApp Alert Status */}
      <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-teal-950 text-white p-6 sm:p-7 rounded-3xl shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/30">
            <MessageSquare className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-black text-emerald-400 uppercase tracking-widest">
              <span>मास्टर अलर्ट सिस्टम (Notification & WhatsApp Hub)</span>
            </div>
            <h3 className="text-lg font-black text-white font-baloo mt-0.5">
              एडमिन अपडेट एवं व्हाट्सएप अलर्ट
            </h3>
            <p className="text-xs text-slate-300 font-medium">
              जब आपकी खबर पब्लिश या स्वीकृत होती है, तो अलर्ट यहाँ और व्हाट्सएप पर भेजे जाते हैं।
            </p>
          </div>
        </div>

        {/* WhatsApp Notification Toggle */}
        <div className="bg-slate-800/80 border border-slate-700 p-3 rounded-2xl flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-bold text-white">व्हाट्सएप अलर्ट (WhatsApp Alerts)</span>
          </div>
          <button
            onClick={() => setWhatsappEnabled(!whatsappEnabled)}
            className={`w-12 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${
              whatsappEnabled ? 'bg-emerald-500' : 'bg-slate-600'
            }`}
          >
            <span
              className={`w-5 h-5 rounded-full bg-white shadow-md transform transition-transform ${
                whatsappEnabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Notification Center Header & Actions */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 font-baloo">
                नोटिफिकेशन सेंटर (Notification Center)
              </h2>
              <span className="text-xs text-slate-500 font-medium">
                कुल {notificationsList.length} में से {unreadCount} अपठित (Unread) हैं
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Filter Tabs */}
            <div className="bg-slate-100 p-1 rounded-2xl flex items-center text-xs font-bold">
              <button
                onClick={() => setActiveFilter('ALL')}
                className={`px-3 py-1.5 rounded-xl transition ${
                  activeFilter === 'ALL'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                सभी ({notificationsList.length})
              </button>
              <button
                onClick={() => setActiveFilter('UNREAD')}
                className={`px-3 py-1.5 rounded-xl transition ${
                  activeFilter === 'UNREAD'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                अपठित ({unreadCount})
              </button>
            </div>

            {/* Mark All Read Button */}
            {unreadCount > 0 && (
              <button
                onClick={() => markAllMutation.mutate()}
                disabled={markAllMutation.isPending}
                className="bg-blue-50 hover:bg-blue-100 text-blue-700 font-black text-xs px-3.5 py-2 rounded-2xl transition flex items-center gap-1.5"
              >
                <CheckCheck className="w-4 h-4" />
                <span>सभी पठित करें</span>
              </button>
            )}
          </div>
        </div>

        {/* Search Bar for Notifications */}
        <div className="relative pt-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="नोटिफिकेशन संदेश या शीर्षक खोजें..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-blue-500 focus:bg-white transition"
          />
        </div>

        {/* Notifications List */}
        <div className="divide-y divide-slate-100 pt-2">
          {isLoading ? (
            <div className="py-12 text-center text-xs text-slate-400 font-bold">
              नोटिफिकेशन लोड हो रहे हैं...
            </div>
          ) : filteredList.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <Bell className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-xs font-bold text-slate-500">कोई नोटिफिकेशन मेल नहीं खाता।</p>
            </div>
          ) : (
            filteredList.map((item) => (
              <div
                key={item._id || item.id}
                className={`py-4 px-3 rounded-2xl transition flex items-start justify-between gap-4 ${
                  !item.isRead ? 'bg-blue-50/50 font-semibold' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  <div
                    className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                      !item.isRead
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    <Bell className="w-4 h-4" />
                  </div>

                  <div className="space-y-1 min-w-0">
                    <h4 className="text-xs sm:text-sm font-black text-slate-900 font-baloo leading-tight">
                      {item.title}
                    </h4>
                    <p className="text-xs text-slate-600 font-normal leading-relaxed">
                      {item.message || item.body}
                    </p>
                    <span className="text-[10px] text-slate-400 font-medium block">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleString('hi-IN')
                        : 'हाल ही में'}
                    </span>
                  </div>
                </div>

                {!item.isRead && (
                  <button
                    onClick={() => markSingleMutation.mutate(item._id || item.id || '')}
                    title="पठित के रूप में चिह्नित करें"
                    className="p-1.5 bg-blue-100 hover:bg-blue-200 text-blue-800 rounded-xl transition text-[11px] font-bold shrink-0 flex items-center gap-1"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>पठित करें</span>
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
