import React from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { User, Shield, Bell, Settings, LogOut, LayoutDashboard } from 'lucide-react';
import { SystemRoles } from '../types';

export const UserAccountLayout: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const staffRoles = [
    SystemRoles.SUPER_ADMIN,
    SystemRoles.ADMIN,
    SystemRoles.EDITOR,
    SystemRoles.REPORTER,
    SystemRoles.CONTENT_MANAGER,
    SystemRoles.AD_MANAGER,
  ];

  const isStaff = user?.roleCodes && user.roleCodes.some((r) => staffRoles.includes(r as any));

  const navItems = [
    { to: '/account/profile', label: 'प्रोफाइल विवरण (Profile)', icon: User },
    { to: '/account/security', label: 'सुरक्षा एवं पासवर्ड (Security)', icon: Shield },
    { to: '/account/notifications', label: 'नोटिफिकेशन्स (Notifications)', icon: Bell },
    { to: '/account/notifications/settings', label: 'नोटिफिकेशन सेटिंग्स (Preferences)', icon: Settings },
  ];

  return (
    <div className="w-full max-w-[1536px] mx-auto py-8 px-4 font-hindi">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Left Account Navigation Sidebar */}
        <aside className="lg:col-span-1 space-y-6">
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-card space-y-4 text-center">
            <div className="w-20 h-20 rounded-2xl bg-[#2C3E70] text-white font-black text-2xl flex items-center justify-center mx-auto shadow-md shadow-[#2C3E70]/20">
              {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900 font-baloo">{user?.displayName || 'यूज़र'}</h2>
              <p className="text-xs font-semibold text-slate-500 mt-0.5">{user?.email}</p>
              <span className="inline-block mt-3 text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-700 px-3 py-1 rounded-full border border-slate-200">
                {user?.roleCodes?.[0] || 'USER'}
              </span>
            </div>
          </div>

          <nav className="bg-white rounded-3xl border border-slate-200 shadow-card p-3 space-y-1.5">
            {isStaff && (
              <NavLink
                to="/admin"
                className="flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-black text-[#2C3E70] bg-slate-100 border border-slate-200 transition mb-2 hover:bg-slate-200"
              >
                <LayoutDashboard className="w-4 h-4 text-[#2C3E70]" />
                एडमिन पैनल खोलें (Admin Panel)
              </NavLink>
            )}

            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition border ${
                      isActive
                        ? 'bg-[#2C3E70] text-white border-[#2C3E70] shadow-md'
                        : 'text-slate-700 hover:bg-slate-50 border-transparent'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              );
            })}

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-extrabold text-red-600 hover:bg-red-50 transition border border-transparent"
            >
              <LogOut className="w-4 h-4" />
              लॉग आउट करें (Logout)
            </button>
          </nav>
        </aside>

        {/* Right Content Area */}
        <main className="lg:col-span-3">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
