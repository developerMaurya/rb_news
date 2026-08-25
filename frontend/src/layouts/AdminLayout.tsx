import React, { useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { hasPermission, hasAnyRole } from '../utils/rbac';
import {
  LayoutDashboard,
  Newspaper,
  FolderTree,
  Folder,
  Image,
  Video,
  Users,
  UserCheck,
  ShieldCheck,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  FileText,
  FileEdit,
  Briefcase,
  Landmark,
  Radio,
  Zap,
  Bell,
  MessageSquare,
  Flag,
  ShieldAlert,
  BarChart3,
  MapPin,
  Tag,
  Globe,
  Mail,
} from 'lucide-react';
import { NotificationBell } from '../components/notifications/NotificationBell';
import { useLanguageStore } from '../stores/languageStore';
import { SystemRoles, SystemPermissions } from '../types';

export const AdminLayout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { user, clearAuth } = useAuthStore();
  const { language, toggleLanguage } = useLanguageStore();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    clearAuth();
    navigate('/login');
  };

  const isHindi = language === 'hi';

  const allNavItems = [
    {
      title: isHindi ? '📊 1. डैशबोर्ड (Overview)' : '📊 1. Dashboard (Overview)',
      path: '/admin',
      icon: <LayoutDashboard className="w-4 h-4 text-red-400" />,
      show: true,
    },
    {
      title: isHindi ? '👥 2. यूज़र प्रबंधन (Users)' : '👥 2. User Management',
      path: '/admin/users',
      icon: <Users className="w-4 h-4 text-orange-400" />,
      show: true,
    },
    {
      title: isHindi ? '🎙️ 3. रिपोर्टर्स (Reporters)' : '🎙️ 3. Reporters Management',
      path: '/admin/reporters',
      icon: <UserCheck className="w-4 h-4 text-blue-400" />,
      show: true,
    },
    {
      title: isHindi ? '🛡️ 4. सब-एडमिन (SubAdmins)' : '🛡️ 4. SubAdmins Management',
      path: '/admin/subadmins',
      icon: <ShieldCheck className="w-4 h-4 text-purple-400" />,
      show: true,
    },
    {
      title: isHindi ? '🗞️ 5. समाचार प्रबंधन (Executive News)' : '🗞️ 5. News Management',
      path: '/admin/news',
      icon: <Newspaper className="w-4 h-4 text-amber-400" />,
      show: true,
    },
    {
      title: isHindi ? '📁 6. कैटेगिरी प्रबंधन (Categories)' : '📁 6. Categories Management',
      path: '/admin/categories',
      icon: <FolderTree className="w-4 h-4 text-teal-400" />,
      show: true,
    },
    {
      title: isHindi ? '📂 7. उप-श्रेणियां (SubCategories)' : '📂 7. SubCategories Master',
      path: '/admin/subcategories',
      icon: <Folder className="w-4 h-4 text-emerald-400" />,
      show: true,
    },
    {
      title: isHindi ? '🗺️ 8. राज्य व ज़िले (Locations)' : '🗺️ 8. Locations & Districts',
      path: '/admin/locations',
      icon: <MapPin className="w-4 h-4 text-rose-400" />,
      show: true,
    },
    {
      title: isHindi ? '🏷️ 9. टैग्स डिक्शनरी (Tags Cloud)' : '🏷️ 9. Tags Dictionary',
      path: '/admin/tags',
      icon: <Tag className="w-4 h-4 text-yellow-400" />,
      show: true,
    },
    {
      title: isHindi ? '🖼️ 10. मीडिया लाइब्रेरी (Media)' : '🖼️ 10. Media Library',
      path: '/admin/media',
      icon: <Image className="w-4 h-4 text-cyan-400" />,
      show: true,
    },
    {
      title: isHindi ? '💬 11. टिप्पणियां गवर्नेंस (Comments)' : '💬 11. Comments Governance',
      path: '/admin/comments',
      icon: <MessageSquare className="w-4 h-4 text-emerald-400" />,
      show: true,
    },
    {
      title: isHindi ? '🔔 14. नोटिफिकेशन्स (Dispatch)' : '🔔 14. Push Notifications',
      path: '/admin/notifications',
      icon: <Bell className="w-4 h-4 text-rose-400" />,
      show: true,
    },
    {
      title: isHindi ? '📜 15. ऑडिट लॉग्स (Security Trail)' : '📜 15. Audit Logs Stream',
      path: '/admin/logs',
      icon: <ShieldAlert className="w-4 h-4 text-amber-500" />,
      show: true,
    },
    {
      title: isHindi ? '📈 16. एनालिटिक्स (Analytics)' : '📈 16. Platform Analytics',
      path: '/admin/analytics',
      icon: <BarChart3 className="w-4 h-4 text-blue-500" />,
      show: true,
    },
    {
      title: isHindi ? '⚙️ 17. एडमिन प्रोफाइल (Profile)' : '⚙️ 17. Security Profile',
      path: '/admin/profile',
      icon: <Settings className="w-4 h-4 text-slate-400" />,
      show: true,
    },
    {
      title: isHindi ? '📧 18. न्यूज़लेटर इन्क्वायरी (Inquiries)' : '📧 18. Newsletter Inquiries',
      path: '/admin/newsletter',
      icon: <Mail className="w-4 h-4 text-amber-400" />,
      show: true,
    },
    {
      title: isHindi ? '💬 19. सहायता व टिकेट्स (Support Tickets)' : '💬 19. Support Tickets',
      path: '/admin/support',
      icon: <MessageSquare className="w-4 h-4 text-rose-400" />,
      show: true,
    },
  ];

  const visibleNavItems = allNavItems.filter((item) => item.show);

  return (
    <div className="min-h-screen flex bg-slate-100 font-hindi text-slate-900 antialiased">
      {/* Sidebar Navigation */}
      <aside
        className={`${
          isSidebarOpen ? 'w-64' : 'w-20'
        } bg-gradient-to-b from-slate-900 via-slate-900 to-red-950 text-slate-200 transition-all duration-300 flex flex-col fixed inset-y-0 left-0 z-50 border-r border-slate-800 shadow-2xl`}
      >
        {/* Sidebar Brand Header */}
        <div className="h-16 px-4 border-b border-slate-800 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-red-600 to-amber-600 flex items-center justify-center text-white font-black text-sm shrink-0 shadow-md">
              ज
            </div>
            {isSidebarOpen && (
              <div className="truncate">
                <span className="text-base font-black text-white block leading-none font-baloo">
                  जन संवाद <span className="text-red-500">एडमिन</span>
                </span>
                <span className="text-[9px] text-red-400 font-extrabold uppercase tracking-widest block mt-0.5">
                  Chief Publishing Hub
                </span>
              </div>
            )}
          </Link>

          <button
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1.5 rounded-xl text-slate-400 hover:bg-slate-800 hover:text-white transition shrink-0"
          >
            {isSidebarOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* Sidebar Nav Items */}
        <nav className="flex-1 overflow-y-auto no-scrollbar p-3 space-y-1">
          {visibleNavItems.map((item) => {
            const isActive =
              location.pathname === item.path ||
              (item.path !== '/admin' && location.pathname.startsWith(item.path));

            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-lg shadow-red-900/50'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                }`}
                title={!isSidebarOpen ? item.title : undefined}
              >
                <span className="shrink-0">{item.icon}</span>
                {isSidebarOpen && <span className="truncate font-baloo text-xs">{item.title}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer User Info */}
        <div className="p-3 border-t border-slate-800 bg-slate-900/90">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-8 h-8 rounded-xl bg-red-600 border border-slate-600 flex items-center justify-center text-white text-xs font-black shrink-0 shadow">
                {user?.firstName?.[0] || 'A'}
              </div>
              {isSidebarOpen && (
                <div className="truncate">
                  <p className="text-xs font-bold text-white truncate font-baloo">{user?.displayName || 'मुख्य संपादक'}</p>
                  <p className="text-[10px] text-amber-400 uppercase tracking-wider font-mono font-bold">
                    {user?.roleCodes?.[0] || 'CHIEF_ADMIN'}
                  </p>
                </div>
              )}
            </div>

            {isSidebarOpen && (
              <button
                onClick={handleLogout}
                className="p-2 text-slate-400 hover:text-red-400 hover:bg-slate-800 rounded-xl transition"
                title="लॉग आउट"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Main Admin Area */}
      <div className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-20'}`}>
        {/* Sticky Admin Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-40 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
            <Link to="/admin" className="hover:text-red-600 transition font-black">{isHindi ? 'एडमिन पोर्टल' : 'Admin Portal'}</Link>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-extrabold capitalize font-baloo">
              {location.pathname.split('/').pop() || (isHindi ? 'डैशबोर्ड' : 'Dashboard')}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Converter Button (Hindi / English Toggle) */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-1.5 text-xs font-black text-slate-800 bg-red-50 hover:bg-red-100 px-3.5 py-1.5 rounded-xl transition border border-red-200 shadow-2xs"
              title={isHindi ? "भाषा बदलें (Switch Language)" : "Switch Language (भाषा बदलें)"}
            >
              <Globe className="w-3.5 h-3.5 text-red-600" />
              <span>{isHindi ? '🌐 English' : '🌐 हिंदी'}</span>
            </button>

            {/* Header Notification Bell Component */}
            <div className="bg-slate-900 px-1 py-0.5 rounded-xl">
              <NotificationBell />
            </div>

            <Link
              to="/"
              target="_blank"
              className="text-xs font-extrabold text-slate-700 bg-slate-100 hover:bg-slate-200 px-3.5 py-1.5 rounded-xl transition border border-slate-200"
            >
              {isHindi ? '🌐 मुख्य वेबसाइट देखें' : '🌐 View Website'}
            </Link>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 text-xs font-extrabold text-red-600 bg-red-50 hover:bg-red-100 px-3.5 py-1.5 rounded-xl transition border border-red-100"
            >
              <LogOut className="w-3.5 h-3.5" />
              {isHindi ? 'लॉग आउट' : 'Logout'}
            </button>
          </div>
        </header>

        {/* Admin Content Area */}
        <main className="p-4 sm:p-6 lg:p-8 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
