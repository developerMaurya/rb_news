import React, { useState, useEffect } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { requestNotificationPermissionAndRegister } from '../../lib/firebase';
import { Bell, X } from 'lucide-react';

export const NotificationBanner: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const { isAuthenticated } = useAuthStore();

  useEffect(() => {
    // Check if user has already made a decision
    const dismissed = localStorage.getItem('jansamvad_notification_banner_dismissed');
    if (!dismissed && typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      setIsVisible(true);
    }
  }, []);

  const handleEnable = async () => {
    setIsVisible(false);
    localStorage.setItem('jansamvad_notification_banner_dismissed', 'true');
    await requestNotificationPermissionAndRegister(isAuthenticated);
  };

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem('jansamvad_notification_banner_dismissed', 'true');
  };

  if (!isVisible) return null;

  return (
    <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-xl border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 font-hindi my-4 max-w-7xl mx-auto">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-red-600 flex items-center justify-center text-white shrink-0 shadow-md">
          <Bell className="w-5 h-5 animate-bounce" />
        </div>
        <div>
          <h4 className="text-sm font-black text-white">क्या आप महत्वपूर्ण ताज़ा खबरों के अलर्ट प्राप्त करना चाहते हैं?</h4>
          <p className="text-xs text-slate-300 font-medium">ब्रेकिंग न्यूज़ और महत्वपूर्ण समाचारों की तुरंत सूचना पाएं।</p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={handleEnable}
          className="bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2 rounded-xl transition shadow-xs"
        >
          सूचनाएँ चालू करें
        </button>
        <button
          onClick={handleDismiss}
          className="bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold px-3 py-2 rounded-xl transition"
        >
          अभी नहीं
        </button>
        <button onClick={handleDismiss} className="p-1 text-slate-400 hover:text-white">
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
