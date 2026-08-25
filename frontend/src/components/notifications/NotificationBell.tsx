import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, CheckCheck, Trash2, Loader2 } from 'lucide-react';
import { notificationApi } from '../../api/notification.api';
import { NotificationItem } from '../../types';

export const NotificationBell: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'read'>('all');
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await notificationApi.getNotifications({ filterState: activeTab, limit: 20 });
      if (res?.success) {
        const list = Array.isArray(res.data) 
          ? res.data 
          : Array.isArray((res.data as any)?.notifications) 
          ? (res.data as any).notifications 
          : [];
        setNotifications(list);

        const count = (res as any).unreadCount ?? (res.data as any)?.unreadCount;
        if (count !== undefined) {
          setUnreadCount(count);
        }
      }

      const countRes = await notificationApi.getUnreadCount();
      if (countRes?.success && countRes.data?.unreadCount !== undefined) {
        setUnreadCount(countRes.data.unreadCount);
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 15000);
    return () => clearInterval(interval);
  }, [activeTab, isOpen]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      await notificationApi.markAsRead(id);
      setNotifications((prev) =>
        prev.map((n) => ((n._id || n.id) === id ? { ...n, isRead: true } : n)),
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark read:', err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationApi.markAllAsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to mark all read:', err);
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await notificationApi.deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => (n._id || n.id) !== id));
    } catch (err) {
      console.error('Failed to delete notification:', err);
    }
  };

  const handleNotificationClick = async (item: NotificationItem) => {
    const targetId = item._id || item.id;
    if (!item.isRead && targetId) {
      await handleMarkAsRead(targetId);
    }
    setIsOpen(false);

    if (item.deepLink?.route) {
      navigate(item.deepLink.route);
    } else if (item.data?.newsId) {
      navigate(`/news/${item.data.newsId}`);
    }
  };

  const filteredItems = notifications.filter((item) => {
    if (activeTab === 'unread') return !item.isRead;
    if (activeTab === 'read') return item.isRead;
    return true;
  });

  return (
    <div className="relative font-hindi" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 rounded-xl text-slate-300 hover:text-white hover:bg-slate-800 transition duration-150 flex items-center justify-center focus:outline-none cursor-pointer"
        title="सूचनाएँ (Notifications)"
      >
        <Bell className="w-5 h-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-slate-900 animate-pulse">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* Notification Dropdown Panel */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden font-hindi">
          {/* Panel Header */}
          <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-red-500" />
              <h3 className="text-sm font-black text-white">सूचनाएँ (Notifications)</h3>
              {unreadCount > 0 && (
                <span className="bg-red-500/20 text-red-400 text-xs font-bold px-2 py-0.5 rounded-full">
                  {unreadCount} नई
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                className="text-xs font-bold text-red-400 hover:text-red-300 flex items-center gap-1 transition cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>सभी पठित करें</span>
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex border-b border-slate-800 bg-slate-950/40 p-1 gap-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`flex-1 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'all'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              सभी ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('unread')}
              className={`flex-1 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'unread'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              अपठित ({unreadCount})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('read')}
              className={`flex-1 py-1.5 rounded-lg transition cursor-pointer ${
                activeTab === 'read'
                  ? 'bg-red-600 text-white shadow-xs'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              पठित ({Math.max(0, notifications.length - unreadCount)})
            </button>
          </div>

          {/* Notification List */}
          <div className="max-h-80 overflow-y-auto divide-y divide-slate-800/60">
            {loading ? (
              <div className="p-8 text-center text-slate-400 flex flex-col items-center gap-2">
                <Loader2 className="w-6 h-6 animate-spin text-red-500" />
                <span className="text-xs">सूचनाएं लोड हो रही हैं...</span>
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="p-8 text-center text-slate-400">
                <Bell className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-50" />
                <p className="text-xs font-medium">कोई सूचना मौजूद नहीं है</p>
              </div>
            ) : (
              filteredItems.map((item, idx) => {
                const notifId = item._id || item.id || `notif_${idx}`;
                const isUnread = !item.isRead;
                return (
                  <div
                    key={notifId}
                    onClick={() => handleNotificationClick(item)}
                    className={`p-3.5 hover:bg-slate-800/60 cursor-pointer transition flex items-start justify-between gap-3 ${
                      isUnread ? 'bg-red-950/20 border-l-4 border-red-600' : 'opacity-85'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {isUnread && (
                          <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />
                        )}
                        <h4 className="text-xs font-black text-white truncate">{item.title}</h4>
                      </div>
                      <p className="text-xs text-slate-300 line-clamp-2 mb-1.5 font-medium">{item.body}</p>
                      <span className="text-[10px] text-slate-400">
                        {item.createdAt ? new Date(item.createdAt).toLocaleString('hi-IN') : ''}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 pt-1">
                      {isUnread && notifId && (
                        <button
                          type="button"
                          onClick={(e) => handleMarkAsRead(notifId, e)}
                          title="पठित चिन्हित करें"
                          className="p-1 text-slate-400 hover:text-emerald-400 rounded-md hover:bg-slate-800 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {notifId && (
                        <button
                          type="button"
                          onClick={(e) => handleDelete(notifId, e)}
                          title="हटाएं"
                          className="p-1 text-slate-400 hover:text-red-400 rounded-md hover:bg-slate-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
};
