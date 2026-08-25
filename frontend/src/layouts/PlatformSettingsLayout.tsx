import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import {
  Sliders,
  Palette,
  Cloud,
  Megaphone,
  Search,
  LayoutGrid,
  ToggleLeft,
  Server,
  ShieldAlert,
} from 'lucide-react';
import { SEOHead } from '../components/common/SEOHead';

export const PlatformSettingsLayout: React.FC = () => {
  const tabs = [
    { title: '🚨 मास्टर परमिशन व SOS (Super Admin)', path: '/admin/settings/master', icon: <ShieldAlert className="w-4 h-4 text-rose-500" /> },
    { title: 'सामान्य सेटिंग्स (General)', path: '/admin/settings/general', icon: <Sliders className="w-4 h-4" /> },
    { title: 'ब्रांडिंग (Branding)', path: '/admin/settings/branding', icon: <Palette className="w-4 h-4" /> },
    { title: 'क्लाउडफ़्लेयर & ऐप्स (Integrations)', path: '/admin/settings/integrations', icon: <Cloud className="w-4 h-4" /> },
    { title: 'विज्ञापन प्रबंधन (Ads)', path: '/admin/settings/ads', icon: <Megaphone className="w-4 h-4" /> },
    { title: 'SEO सेटिंग्स (SEO)', path: '/admin/settings/seo', icon: <Search className="w-4 h-4" /> },
    { title: 'होमपेज लेआउट (Homepage)', path: '/admin/settings/homepage', icon: <LayoutGrid className="w-4 h-4" /> },
    { title: 'फीचर फ्लैग्स (Features)', path: '/admin/settings/features', icon: <ToggleLeft className="w-4 h-4" /> },
    { title: 'सिस्टम & मेंटेनेंस (System)', path: '/admin/settings/system', icon: <Server className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6 font-hindi">
      <SEOHead title="सुपर एडमिन प्लेटफ़ॉर्म सेटिंग्स - Jan Samvad Admin" />

      {/* Title Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase text-[#2C3E70] bg-slate-100 px-3 py-1 rounded-full border border-slate-200 tracking-wider">
            <ShieldAlert className="w-3.5 h-3.5 text-[#2C3E70]" /> Super Admin Access Only
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-950 mt-2 font-baloo">
            जन संवाद प्लेटफ़ॉर्म ग्लोबल सेटिंग्स (Platform Control System)
          </h1>
          <p className="text-xs text-slate-500 font-medium mt-1">
            वेबसाइट कन्फिगरेशन, ब्रांडिंग, क्लाउडफ़्लेयर मीडिया, विज्ञापन, SEO एवं सिस्टम मेंटेनेंस
          </p>
        </div>
      </div>

      {/* Tabs & Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Settings Navigation Tabs */}
        <aside className="md:col-span-1 bg-white p-3 rounded-3xl border border-slate-200 shadow-card space-y-1.5 self-start">
          {tabs.map((tab) => (
            <NavLink
              key={tab.path}
              to={tab.path}
              end={tab.path === '/admin/settings/general'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-extrabold transition ${
                  isActive
                    ? 'bg-[#2C3E70] text-white shadow-md'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                }`
              }
            >
              <span>{tab.icon}</span>
              <span className="truncate">{tab.title}</span>
            </NavLink>
          ))}
        </aside>

        {/* Dynamic Tab Page Body */}
        <main className="md:col-span-3">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
