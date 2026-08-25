import React, { useState } from 'react';
import { Link, useNavigate, Outlet, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { useQuery } from '@tanstack/react-query';
import { notificationApi } from '../api/notification.api';
import { NotificationBell } from '../components/notifications/NotificationBell';
import { 
  ShieldCheck, 
  FileCheck, 
  CheckCircle2, 
  User, 
  Bell, 
  Globe, 
  LogOut, 
  Menu, 
  X,
  TrendingUp,
  Calendar,
  Edit3,
  CloudSun,
  LayoutDashboard,
  Newspaper,
  MessageSquare
} from 'lucide-react';

export const SubAdminLayout: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { user, logout } = useAuthStore();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const activeTab = searchParams.get('tab') || 'overview';

  // Unread notifications count
  const { data: unreadData } = useQuery({
    queryKey: ['subAdminUnreadCount'],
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
      label: 'डैशबोर्ड ओवरव्यू (Overview)',
      icon: LayoutDashboard,
      badge: 'Main',
      color: 'text-amber-400',
    },
    {
      id: 'pending',
      label: 'समीक्षाधीन क्यू (Pending Queue)',
      icon: FileCheck,
      badge: 'Review',
      color: 'text-amber-400',
    },
    {
      id: 'approved',
      label: 'स्वीकृत व लाइव खबरें (Approved)',
      icon: CheckCircle2,
      badge: 'Approved',
      color: 'text-emerald-400',
    },
    {
      id: 'epaper',
      label: '📰 ई-पेपर जनरेटर (E-Paper)',
      icon: Newspaper,
      badge: 'PDF Build',
      color: 'text-[#cc0000]',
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
      label: 'सम्पादकीय सपोर्ट व टिकेट्स',
      icon: MessageSquare,
      badge: 'Support',
      color: 'text-amber-400',
    },
    {
      id: 'profile',
      label: 'सब-एडमिन प्रोफाइल व सुरक्षा',
      icon: User,
      badge: 'Profile',
      color: 'text-teal-400',
    },
  ];

  const handleNavClick = (tabId: string) => {
    navigate(`/dashboard/subadmin?tab=${tabId}`);
    setMobileSidebarOpen(false);
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col md:flex-row bg-slate-950 font-hindi text-slate-100">
      {/* Mobile Header Bar */}
      <div className="md:hidden bg-slate-900 border-b border-slate-800 p-4 flex items-center justify-between z-50">
        <Link to="/dashboard/subadmin" className="flex items-center gap-2">
          <div className="w-8 h-8 bg-amber-600 rounded-xl flex items-center justify-center">
            <Edit3 className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-black text-white font-baloo">सब-एडमिन पोर्टल</span>
        </Link>

        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="p-2 bg-slate-800 text-slate-200 rounded-xl"
        >
          {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* LEFT SIDEBAR (Fixed & Independently Scrollable) */}
      <aside
        className={`${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 transition-transform duration-300 fixed md:static inset-y-0 left-0 z-40 w-72 bg-gradient-to-b from-slate-900 via-amber-950/80 to-slate-900 border-r border-slate-800/80 text-slate-300 h-full overflow-y-auto shrink-0 flex flex-col justify-between`}
      >
        {/* Top Branding Section */}
        <div>
          <div className="p-6 border-b border-slate-800/80 flex items-center justify-between">
            <Link to="/dashboard/subadmin" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-gradient-to-tr from-amber-600 to-orange-600 rounded-2xl flex items-center justify-center shadow-lg group-hover:scale-105 transition">
                <ShieldCheck className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-base font-black text-white tracking-wide font-baloo block leading-tight">
                  जन संवाद <span className="text-amber-400">सब-एडमिन</span>
                </span>
                <span className="text-[10px] text-amber-300/80 font-bold uppercase tracking-wider block">
                  Copy Editor Console
                </span>
              </div>
            </Link>
          </div>

          {/* SubAdmin Status Pill */}
          <div className="mx-4 my-4 p-3 bg-slate-900/80 rounded-2xl border border-amber-900/40 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-600 text-white font-black text-xs flex items-center justify-center shrink-0 shadow">
              {user?.avatar ? (
                <img src={user.avatar} alt="Avatar" className="w-full h-full rounded-xl object-cover" />
              ) : (
                (user?.displayName || user?.firstName || 'S')[0].toUpperCase()
              )}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs font-black text-white truncate font-baloo leading-snug">
                {user?.displayName || user?.firstName || 'सब-एडमिन सम्पादक'}
              </h4>
              <span className="text-[10px] text-amber-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                कॉपी एडिटर पोर्टल (Copy Editor)
              </span>
            </div>
          </div>

          {/* Navigation Menu List */}
          <nav className="px-3 space-y-1">
            <div className="px-3 py-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
              सम्पादकीय मेनू (Editorial Menu)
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
                      ? 'bg-amber-600 text-white shadow-lg shadow-amber-600/30'
                      : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-4.5 h-4.5 ${isActive ? 'text-white' : item.color}`} />
                    <span className="font-baloo text-xs">{item.label}</span>
                  </div>

                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-black ${
                      isActive
                        ? 'bg-amber-700 text-white'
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
          <button
            onClick={handleLogout}
            className="w-full p-2.5 bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 rounded-2xl text-xs font-bold transition flex items-center justify-center gap-2 border border-rose-900/40"
          >
            <LogOut className="w-4 h-4" />
            <span>लॉगआउट (Logout)</span>
          </button>
        </div>
      </aside>

      {/* RIGHT MAIN CONTENT AREA (Independently Scrollable) */}
      <main className="flex-1 h-full overflow-y-auto bg-slate-100 text-slate-900 flex flex-col">
        {/* Sticky Top Header Bar */}
        <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-6 py-3.5 flex items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
              सब-एडमिन पोर्टल /
            </span>
            <span className="text-sm font-black text-slate-900 font-baloo capitalize">
              {navItems.find((n) => n.id === activeTab)?.label || 'सम्पादकीय समीक्षा'}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Main Website Link Button (Placed on Top Header Bar) */}
            <Link
              to="/"
              target="_blank"
              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-slate-200"
            >
              <Globe className="w-3.5 h-3.5 text-blue-600" />
              <span>मुख्य वेबसाइट देखें</span>
            </Link>

            {/* Live Date Indicator */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-600 rounded-xl text-xs font-bold">
              <Calendar className="w-3.5 h-3.5 text-amber-600" />
              <span>{new Date().toLocaleDateString('hi-IN', { weekday: 'long', day: 'numeric', month: 'short' })}</span>
            </div>

            {/* Notification Bell Component */}
            <div className="bg-slate-900 px-1 py-0.5 rounded-xl">
              <NotificationBell />
            </div>
          </div>
        </header>

        {/* Dynamic Outlet Page Content */}
        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
