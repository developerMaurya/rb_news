import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams, Outlet } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useQuery } from '@tanstack/react-query';
import { notificationApi } from '../api/notification.api';
import { NotificationBell } from '../components/notifications/NotificationBell';
import { SOSEmergencyModal } from '../components/common/SOSEmergencyModal';
import { 
  Mic, 
  LayoutDashboard, 
  FileText, 
  PlusCircle, 
  User, 
  Bell, 
  Globe, 
  LogOut, 
  Menu, 
  X,
  TrendingUp,
  CloudSun,
  ShieldCheck,
  Calendar,
  Zap,
  MessageSquare,
  ShieldAlert
} from 'lucide-react';

export const ReporterLayout: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, logout } = useAuthStore();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [isSosModalOpen, setIsSosModalOpen] = useState(false);

  const activeTab = searchParams.get('tab') || 'overview';

  // Unread notifications count
  const { data: unreadData } = useQuery({
    queryKey: ['reporterUnreadCount'],
    queryFn: () => notificationApi.getUnreadCount(),
    enabled: !!user,
  });
  const unreadCount = unreadData?.data?.unreadCount || 0;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    {
      id: 'overview',
      label: 'डैशबोर्ड ओवरव्यू',
      icon: LayoutDashboard,
      badge: 'Main',
      color: 'text-blue-400',
    },
    {
      id: 'create',
      label: '+ नई खबर सबमिट करें (Single Form)',
      icon: PlusCircle,
      badge: '+ Write',
      color: 'text-amber-400',
    },
    {
      id: 'submissions',
      label: 'मेरी सबमिट खबरें',
      icon: FileText,
      badge: 'Submissions',
      color: 'text-emerald-400',
    },
    {
      id: 'notifications',
      label: 'नोटिफिकेशन सेंटर',
      icon: Bell,
      badge: unreadCount > 0 ? `${unreadCount} New` : 'Alerts',
      color: 'text-rose-400',
    },
    {
      id: 'support',
      label: 'सहायता व सहयोग केंद्र',
      icon: MessageSquare,
      badge: 'Support',
      color: 'text-amber-400',
    },
    {
      id: 'profile',
      label: 'रिपोर्टर प्रोफाइल व सुरक्षा',
      icon: User,
      badge: 'Profile',
      color: 'text-teal-400',
    },
  ];

  const handleNavClick = (tabId: string) => {
    navigate(`/dashboard/reporter?tab=${tabId}`);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col md:flex-row bg-slate-950 font-hindi text-slate-100">
      {/* Mobile Header Bar */}
      <div className="md:hidden bg-slate-900 border-b border-slate-800 p-4 flex items-center justify-between z-50">
        <Link to="/dashboard/reporter" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-red-600 rounded-xl flex items-center justify-center">
            <Mic className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-black text-white font-baloo">जन संवाद संवाददाता</span>
        </Link>

        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="p-2 bg-slate-800 text-slate-200 rounded-xl"
        >
          {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* LEFT SIDEBAR (Fixed & Independently Scrollable with Red-Slate Gradient Theme) */}
      <aside
        className={`${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 transition-transform duration-300 fixed md:static inset-y-0 left-0 z-40 w-72 bg-gradient-to-b from-slate-900 via-slate-900 to-red-950 border-r border-slate-800/80 text-slate-300 h-full overflow-y-auto shrink-0 flex flex-col justify-between shadow-2xl`}
      >
        {/* Top Branding Section */}
        <div>
          <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
            <Link to="/dashboard/reporter" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-tr from-red-600 to-rose-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-105 transition">
                <Mic className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-base font-black text-white tracking-wide font-baloo block leading-tight">
                  जन संवाद <span className="text-red-500">रिपोर्टर</span>
                </span>
                <span className="text-[10px] text-red-400 font-bold uppercase tracking-wider block">
                  Field Editorial Console
                </span>
              </div>
            </Link>
          </div>

          {/* Reporter Status Pill */}
          <div className="mx-4 my-4 p-3 bg-slate-800/60 rounded-2xl border border-slate-700/50 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow">
              {user?.avatar ? (
                <img src={user.avatar} alt="Avatar" className="w-full h-full rounded-xl object-cover" />
              ) : (
                (user?.displayName || user?.firstName || 'R')[0].toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-black text-white truncate font-baloo leading-snug">
                {user?.displayName || user?.firstName || 'संवाददाता'}
              </h4>
              <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                सक्रिय संवाददाता (Active Staff)
              </span>
            </div>
          </div>

          {/* Navigation Menu List */}
          <nav className="px-3 space-y-1">
            <div className="px-3 py-2 text-[10px] font-black text-slate-400 uppercase tracking-widest">
              मुख्य कंसोल (Console Menu)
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
                    <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-white' : item.color}`} />
                    <span className="font-baloo text-xs">{item.label}</span>
                  </div>

                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                      isActive
                        ? 'bg-red-800 text-white'
                        : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-slate-200'
                    }`}
                  >
                    {item.badge}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions Footer */}
        <div className="p-4 border-t border-slate-800/80 space-y-2">
          <Link
            to="/"
            target="_blank"
            className="w-full p-2.5 bg-slate-800/80 hover:bg-slate-800 text-slate-200 rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2 border border-slate-700/60"
          >
            <Globe className="w-4 h-4 text-red-400" />
            <span>मुख्य वेबसाइट देखें</span>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full p-2.5 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2 border border-rose-900/40"
          >
            <LogOut className="w-4 h-4" />
            <span>लॉगआउट (Logout)</span>
          </button>
        </div>
      </aside>

      {/* RIGHT MAIN CONTENT AREA */}
      <main className="flex-1 h-full overflow-y-auto bg-slate-100 text-slate-900 flex flex-col">
        {/* Sticky Top Header Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-6 py-3.5 flex items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
              कंसोल /
            </span>
            <span className="text-sm font-black text-slate-900 font-baloo capitalize">
              {navItems.find((n) => n.id === activeTab)?.label || 'रिपोर्टर कंसोल'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Live Date Indicator */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>{new Date().toLocaleDateString('hi-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</span>
            </div>

            {/* Floating SOS Trigger Button */}
            <button
              onClick={() => setIsSosModalOpen(true)}
              className="bg-rose-600 hover:bg-rose-700 text-white font-black text-xs px-3 py-1.5 rounded-xl transition shadow-sm flex items-center gap-1 animate-pulse"
              title="आपातकालीन SOS भेजें"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>🚨 SOS</span>
            </button>

            {/* Header Notification Bell Component */}
            <div className="bg-slate-900 px-1 py-0.5 rounded-xl">
              <NotificationBell />
            </div>

            <Link
              to="/"
              target="_blank"
              className="text-xs font-extrabold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-xl transition border border-slate-200"
            >
              🌐 लाइव साइट
            </Link>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8 flex-1">
          <Outlet />
        </div>
      </main>

      <SOSEmergencyModal isOpen={isSosModalOpen} onClose={() => setIsSosModalOpen(false)} />
    </div>
  );
};
