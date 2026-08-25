import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useAuthStore } from '../stores/authStore';
import { categoryApi } from '../api/category.api';
import { weatherApi } from '../api/weather.api';
import { notificationApi } from '../api/notification.api';
import { newsletterApi } from '../api/newsletter.api';
import { toast } from '../stores/toastStore';
import { SearchModal } from '../components/layout/SearchModal';
import { NotificationBanner } from '../components/notifications/NotificationBanner';
import {
  Search,
  Menu,
  X,
  User as UserIcon,
  LogOut,
  ChevronDown,
  Calendar,
  CloudSun,
  FileText,
  Bell,
  Shield,
  AlertTriangle,
  Moon,
  Sun,
  MessageCircle,
  MapPin,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { SystemRoles } from '../types';

const CITY_OPTIONS = [
  { name: 'सभी शहर (All Cities)', value: 'ALL', weatherQuery: 'वाराणसी' },
  { name: '📍 वाराणसी (Varanasi)', value: 'वाराणसी', weatherQuery: 'वाराणसी' },
  { name: '📍 लखनऊ (Lucknow)', value: 'लखनऊ', weatherQuery: 'लखनऊ' },
  { name: '📍 प्रयागराज (Prayagraj)', value: 'प्रयागराज', weatherQuery: 'प्रयागराज' },
  { name: '📍 गोरखपुर (Gorakhpur)', value: 'गोरखपुर', weatherQuery: 'गोरखपुर' },
  { name: '📍 कानपुर (Kanpur)', value: 'कानपुर', weatherQuery: 'कानपुर' },
  { name: '📍 गाजीपुर (Ghazipur)', value: 'गाजीपुर', weatherQuery: 'गाजीपुर' },
  { name: '📍 नोएडा (Noida)', value: 'नोएडा', weatherQuery: 'नोएडा' },
  { name: '📍 दिल्ली (Delhi)', value: 'दिल्ली', weatherQuery: 'दिल्ली' },
  { name: '📍 आगरा (Agra)', value: 'आगरा', weatherQuery: 'आगरा' },
  { name: '📍 अयोध्या (Ayodhya)', value: 'अयोध्या', weatherQuery: 'अयोध्या' },
  { name: '📍 मेरठ (Meerut)', value: 'मेरठ', weatherQuery: 'मेरठ' },
];

export const PublicLayout: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [selectedCity, setSelectedCity] = useState(() => {
    return localStorage.getItem('jansamvad_selected_city') || 'ALL';
  });

  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('jansamvad_theme_dark') === 'true';
  });

  const toggleDarkMode = () => {
    const nextDark = !isDarkMode;
    setIsDarkMode(nextDark);
    localStorage.setItem('jansamvad_theme_dark', String(nextDark));
    if (nextDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [isSubmittingNewsletter, setIsSubmittingNewsletter] = useState(false);

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail || !newsletterEmail.includes('@')) {
      toast.error('कृपया एक वैध ईमेल पता दर्ज करें (Valid Email required)');
      return;
    }

    setIsSubmittingNewsletter(true);
    try {
      const res = await newsletterApi.subscribe(newsletterEmail);
      if (res.success) {
        toast.success(res.message || '🎉 न्यूज़लेटर की सदस्यता लेने के लिए आपका धन्यवाद!');
        setNewsletterEmail('');
      }
    } catch (err: any) {
      toast.error(err?.message || 'न्यूज़लेटर साइनअप में समस्या आई।');
    } finally {
      setIsSubmittingNewsletter(false);
    }
  };

  const { user, isAuthenticated, clearAuth } = useAuthStore();
  const location = useLocation();

  const handleCityChange = (cityVal: string) => {
    setSelectedCity(cityVal);
    localStorage.setItem('jansamvad_selected_city', cityVal);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('jansamvad_city_changed', { detail: cityVal }));
    }
  };

  // Automatic Geolocation Detection on Page Load
  useEffect(() => {
    const savedCity = localStorage.getItem('jansamvad_selected_city');
    if (!savedCity && typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const res = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=hi`
            );
            const data = await res.json();
            const detectedCity = data.city || data.locality || data.principalSubdivision;
            if (detectedCity) {
              const matchedOption = CITY_OPTIONS.find((c) =>
                detectedCity.toLowerCase().includes(c.value.toLowerCase())
              );
              if (matchedOption) {
                setSelectedCity(matchedOption.value);
                localStorage.setItem('jansamvad_selected_city', matchedOption.value);
                window.dispatchEvent(new CustomEvent('jansamvad_city_changed', { detail: matchedOption.value }));
              }
            }
          } catch (e) {
            // Geolocation fallback
          }
        },
        () => {
          // Geolocation permission denied or timeout
        },
        { timeout: 5000 }
      );
    }
  }, []);

  // Fetch API categories
  const { data: categoriesData } = useQuery({
    queryKey: ['categoriesList'],
    queryFn: () => categoryApi.getCategories({ limit: 20 }),
    staleTime: 1000 * 60 * 10,
  });

  const targetWeatherQuery =
    selectedCity === 'ALL'
      ? 'वाराणसी'
      : CITY_OPTIONS.find((c) => c.value === selectedCity)?.weatherQuery || selectedCity;

  // Fetch Weather snippet dynamically based on selected/detected city
  const { data: weatherData } = useQuery({
    queryKey: ['headerWeather', targetWeatherQuery],
    queryFn: () => weatherApi.getWeather(targetWeatherQuery),
    enabled: false,
    staleTime: 1000 * 60 * 15,
  });

  // Fetch Unread Notification Count
  const { data: unreadResponse } = useQuery({
    queryKey: ['userUnreadNotificationCount'],
    queryFn: () => notificationApi.getUnreadCount(),
    enabled: isAuthenticated,
    refetchInterval: 1000 * 60 * 2,
  });

  const categories = categoriesData?.data || [];
  const primaryCategories = categories.slice(0, 9);
  const overflowCategories = categories.slice(9);

  const fallbackNav = [
    {
      name: 'होम',
      path: '/',
      subCategories: [],
    },
    {
      name: 'उत्तर प्रदेश',
      path: '/state/uttar-pradesh',
      subCategories: [
        { nameHindi: 'वाराणसी', slug: 'varanasi-news', icon: '🕌' },
        { nameHindi: 'लखनऊ', slug: 'lucknow-news', icon: '🏛️' },
        { nameHindi: 'प्रयागराज', slug: 'prayagraj-news', icon: '🛕' },
        { nameHindi: 'गोरखपुर', slug: 'gorakhpur-news', icon: '📍' },
        { nameHindi: 'कानपुर', slug: 'kanpur-news', icon: '🏭' },
        { nameHindi: 'गाजीपुर', slug: 'ghazipur-news', icon: '📍' },
      ],
    },
    { name: 'राष्ट्रीय', path: '/category/national', subCategories: [] },
    { name: 'राजनीति', path: '/category/politics', subCategories: [] },
    {
      name: 'खेल',
      path: '/category/sports',
      subCategories: [
        { nameHindi: 'क्रिकेट', slug: 'cricket', icon: '🏏' },
        { nameHindi: 'फ़ुटबॉल', slug: 'football', icon: '⚽' },
        { nameHindi: 'बैडमिंटन', slug: 'badminton', icon: '🏸' },
      ],
    },
    {
      name: 'व्यापार',
      path: '/category/business',
      subCategories: [
        { nameHindi: 'शेयर बाजार', slug: 'stock-market', icon: '📈' },
        { nameHindi: 'सोना-चांदी भाव', slug: 'gold-rate', icon: '💰' },
        { nameHindi: 'बजट 2026', slug: 'budget-2026', icon: '📊' },
      ],
    },
    {
      name: 'मनोरंजन',
      path: '/category/entertainment',
      subCategories: [
        { nameHindi: 'बॉलीवुड', slug: 'bollywood', icon: '🌟' },
        { nameHindi: 'ओटीटी समाचार', slug: 'ott-news', icon: '📺' },
        { nameHindi: 'टेलीविजन', slug: 'tv-news', icon: '📺' },
      ],
    },
    {
      name: 'तकनीक',
      path: '/category/technology',
      subCategories: [
        { nameHindi: 'स्मार्टफोन', slug: 'smartphones', icon: '📱' },
        { nameHindi: 'एआई समाचार', slug: 'ai-news', icon: '🤖' },
        { nameHindi: 'ऑटो मोबाइल', slug: 'automobile', icon: '🚗' },
      ],
    },
    { name: 'स्वास्थ्य', path: '/category/health', subCategories: [] },
    { name: 'कृषि', path: '/category/agriculture', subCategories: [] },
  ];

  const SUBCATEGORY_MAP: Record<string, Array<{ nameHindi: string; slug: string; icon?: string }>> = {
    'uttar-pradesh': [
      { nameHindi: 'वाराणसी समाचार', slug: 'varanasi-news', icon: '🕌' },
      { nameHindi: 'लखनऊ समाचार', slug: 'lucknow-news', icon: '🏛️' },
      { nameHindi: 'प्रयागराज समाचार', slug: 'prayagraj-news', icon: '🛕' },
      { nameHindi: 'गोरखपुर समाचार', slug: 'gorakhpur-news', icon: '📍' },
      { nameHindi: 'कानपुर समाचार', slug: 'kanpur-news', icon: '🏭' },
      { nameHindi: 'गाजीपुर समाचार', slug: 'ghazipur-news', icon: '📍' },
    ],
    sports: [
      { nameHindi: 'क्रिकेट समाचार', slug: 'cricket', icon: '🏏' },
      { nameHindi: 'फ़ुटबॉल', slug: 'football', icon: '⚽' },
      { nameHindi: 'बैडमिंटन', slug: 'badminton', icon: '🏸' },
      { nameHindi: 'टेनिस', slug: 'tennis', icon: '🎾' },
    ],
    technology: [
      { nameHindi: 'स्मार्टफोन', slug: 'smartphones', icon: '📱' },
      { nameHindi: 'एआई समाचार', slug: 'ai-news', icon: '🤖' },
      { nameHindi: 'ऑटो मोबाइल', slug: 'automobile', icon: '🚗' },
      { nameHindi: 'गैजेट्स', slug: 'gadgets', icon: '💻' },
    ],
    entertainment: [
      { nameHindi: 'बॉलीवुड', slug: 'bollywood', icon: '🌟' },
      { nameHindi: 'ओटीटी समाचार', slug: 'ott-news', icon: '📺' },
      { nameHindi: 'टेलीविजन', slug: 'tv-news', icon: '📺' },
      { nameHindi: 'फिल्म रिव्यू', slug: 'movie-reviews', icon: '🎬' },
    ],
    business: [
      { nameHindi: 'शेयर बाजार', slug: 'stock-market', icon: '📈' },
      { nameHindi: 'सोना-चांदी भाव', slug: 'gold-rate', icon: '💰' },
      { nameHindi: 'बजट 2026', slug: 'budget-2026', icon: '📊' },
      { nameHindi: 'बैंक समाचार', slug: 'bank-news', icon: '🏦' },
    ],
    politics: [
      { nameHindi: 'चुनाव 2026', slug: 'elections', icon: '🗳️' },
      { nameHindi: 'संसद समाचार', slug: 'parliament', icon: '🏛️' },
      { nameHindi: 'सरकारी नीतियां', slug: 'policies', icon: '📜' },
    ],
    national: [
      { nameHindi: 'केंद्र सरकार', slug: 'central-govt', icon: '🏛️' },
      { nameHindi: 'सुप्रीम कोर्ट', slug: 'supreme-court', icon: '⚖️' },
      { nameHindi: 'रक्षा एवं सुरक्षा', slug: 'defense', icon: '🛡️' },
    ],
  };

  const displayNav =
    primaryCategories.length > 0
      ? [
          { name: 'होम', path: '/', subCategories: [] },
          ...primaryCategories.map((c: any) => {
            const apiSubCats = c.subCategories || c.subcategories || [];
            const mappedSubCats = SUBCATEGORY_MAP[c.slug] || [];
            return {
              name: c.hindiName || c.name,
              path: `/category/${c.slug}`,
              subCategories: apiSubCats.length > 0 ? apiSubCats : mappedSubCats,
            };
          }),
        ]
      : fallbackNav;

  const todayHindiDate = new Date().toLocaleDateString('hi-IN', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const weatherInfo = weatherData?.data;
  const unreadCount = unreadResponse?.data?.unreadCount || 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-hindi antialiased selection:bg-[#cc0000] selection:text-white">
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />

      {/* 1. Top Utility Strip */}
      <div className="bg-[#0f172a] text-slate-200 text-xs py-1.5 px-4 border-b border-slate-800">
        <div className="w-full px-2 sm:px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-[11px] font-medium">
            <span className="flex items-center gap-1.5 text-slate-300">
              <Calendar className="w-3.5 h-3.5 text-amber-400" />
              {todayHindiDate}
            </span>

            {/* Interactive City Selector Dropdown */}
            <div className="flex items-center gap-1 bg-slate-800 text-amber-300 px-2 py-0.5 rounded border border-slate-700 font-bold">
              <MapPin className="w-3 h-3 text-red-500" />
              <select
                value={selectedCity}
                onChange={(e) => handleCityChange(e.target.value)}
                className="bg-transparent text-amber-300 focus:outline-none cursor-pointer text-[11px]"
              >
                {CITY_OPTIONS.map((city) => (
                  <option key={city.value} value={city.value} className="bg-slate-900 text-white">
                    {city.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Live Weather Forecast */}
            <span className="hidden sm:flex items-center gap-1 text-slate-200 bg-slate-800/60 px-2 py-0.5 rounded border border-slate-700/50">
              {(() => {
                const tempVal = (weatherInfo as any)?.temperature ?? (weatherInfo as any)?.temp ?? 32;
                const conditionVal = (weatherInfo as any)?.condition ?? (weatherInfo as any)?.weatherCondition ?? 'धूप';
                return `${tempVal}°C (${conditionVal})`;
              })()}
            </span>
          </div>

          <div className="hidden md:block text-[11px] font-extrabold text-amber-400 animate-pulse">
            🔥 जनसंवाद की आवाज़, दुनिया की गूंज 🔥
          </div>

          <div className="flex items-center gap-3 text-[11px]">
            {/* SVG Golden Social Icons */}
            <div className="hidden sm:flex items-center gap-3 text-slate-300 border-r border-slate-700 pr-3">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-amber-400 transition" title="Facebook">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </a>
              <a href="https://twitter.com" target="_blank" rel="noreferrer" className="hover:text-amber-400 transition" title="X (Twitter)">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-amber-400 transition" title="Instagram">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" className="hover:text-amber-400 transition" title="YouTube">
                <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
              </a>
            </div>

            {/* ALERTS Button */}
            <button className="flex items-center gap-1 font-black text-amber-400 hover:text-amber-300 transition text-[11px] bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/30">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              <span>ALERTS</span>
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDarkMode}
              className={`p-1.5 rounded-full transition flex items-center gap-1 ${
                isDarkMode ? 'text-amber-400 bg-slate-800 border border-amber-400/40' : 'text-slate-300 hover:text-white'
              }`}
              title={isDarkMode ? 'लाइट मोड चालू करें' : 'ब्लैक एंड व्हाइट डार्क मोड चालू करें'}
            >
              {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            {/* Logged in User Profile Avatar & Name Link */}
            {isAuthenticated && user ? (
              <Link
                to="/dashboard/user"
                className="flex items-center gap-1.5 text-white font-bold bg-gradient-to-r from-slate-800 to-red-950 hover:from-slate-700 hover:to-red-900 px-3 py-1 rounded-full border border-slate-700 transition shadow-xs"
              >
                {user.avatar || (user as any).profileImage ? (
                  <img
                    src={user.avatar || (user as any).profileImage}
                    alt="Avatar"
                    className="w-4 h-4 rounded-full object-cover border border-amber-400"
                  />
                ) : (
                  <UserIcon className="w-3.5 h-3.5 text-amber-400" />
                )}
                <span className="text-xs font-black truncate max-w-[120px]">
                  {user.displayName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'पाठक'}
                </span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="text-slate-200 hover:text-white transition font-bold flex items-center gap-1 bg-slate-800/80 px-2.5 py-1 rounded-full border border-slate-700"
              >
                <UserIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>लॉग इन</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* 2. Main Single-Row Header with Subcategory Dropdown Menus */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-xs">
        <div className="w-full px-2 sm:px-4 lg:px-6 py-2.5 flex items-center justify-between gap-4">
          {/* Left: Logo Emblem Badge */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <div className="h-11 px-3 bg-[#800000] rounded-xl flex items-center justify-center border-2 border-[#cc0000] shadow-md group-hover:bg-[#cc0000] transition">
              <div className="text-center">
                <span className="text-[9px] font-black text-amber-400 uppercase tracking-widest block leading-none">NEWS</span>
                <span className="text-lg font-black text-white font-baloo tracking-tight block leading-none my-0.5">जन संवाद</span>
                <span className="text-[8px] font-black text-white uppercase tracking-widest block leading-none">NEWS</span>
              </div>
            </div>
          </Link>

          {/* Center: Category Navigation Items with Subcategory Dropdown Menus */}
          <nav className="hidden lg:flex items-center gap-1 overflow-visible py-1 flex-1 px-4 relative z-50">
            {displayNav.map((item: any) => {
              const isActive = location.pathname === item.path;
              const subCats = item.subCategories || item.subcategories || [];

              return (
                <div key={item.path} className="relative group shrink-0">
                  <Link
                    to={item.path}
                    className={`px-3 py-1.5 text-xs font-extrabold transition shrink-0 whitespace-nowrap rounded-lg flex items-center gap-1 ${
                      isActive
                        ? 'text-[#cc0000] font-black bg-red-50'
                        : 'text-slate-700 hover:text-[#cc0000] hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.name}</span>
                    {subCats.length > 0 && <span className="text-[10px]">▾</span>}
                  </Link>

                  {/* Subcategory Hover Dropdown Menu */}
                  {subCats.length > 0 && (
                    <div className="absolute left-0 top-full hidden group-hover:block bg-white text-slate-800 border border-slate-200 rounded-xl shadow-xl p-2 min-w-[170px] z-50 animate-in fade-in-50 slide-in-from-top-2 duration-150">
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider px-2 py-1 border-b border-slate-100 mb-1">
                        उप-श्रेणियां (Subcategories)
                      </div>
                      {subCats.map((sub: any) => (
                        <Link
                          key={sub._id || sub.slug}
                          to={
                            item.path.startsWith('/state/')
                              ? `${item.path}?district=${sub.slug}`
                              : `${item.path}?subcategory=${sub.slug}`
                          }
                          className="block px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:text-[#cc0000] hover:bg-red-50 rounded-lg transition"
                        >
                          {sub.icon ? `${sub.icon} ` : ''}{sub.nameHindi || sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <Link to="/contact" className="px-3 py-1.5 text-xs font-extrabold text-slate-700 hover:text-[#cc0000] shrink-0">
              विज्ञापन दें
            </Link>
          </nav>

          {/* Right: E-Paper, WhatsApp Button, Language Selector & Search */}
          <div className="flex items-center gap-3 shrink-0">
            <Link to="/epaper" className="hidden sm:flex flex-col items-center text-[10px] font-black text-slate-700 hover:text-[#cc0000] transition">
              <FileText className="w-4 h-4 text-red-600" />
              <span>E-PAPER</span>
            </Link>

            <a
              href="https://whatsapp.com"
              target="_blank"
              rel="noreferrer"
              className="hidden sm:flex items-center gap-1 text-[11px] font-black text-slate-700 hover:text-[#25D366] transition px-2 py-1 rounded-lg border border-slate-200"
            >
              <MessageCircle className="w-4 h-4 text-[#25D366]" />
              <span>व्हाट्सएप</span>
            </a>

            <div className="hidden sm:flex items-center gap-1 text-xs font-bold text-slate-700 bg-slate-100 border border-slate-200 px-2.5 py-1 rounded-full">
              <span>🇮🇳 हिन्दी</span>
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </div>

            <button
              onClick={() => setIsSearchOpen(true)}
              className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 hover:text-[#cc0000] transition"
              title="खोजें"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Mobile Drawer Toggle */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 transition"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {isMobileMenuOpen && (
          <div className="lg:hidden bg-slate-900 text-white border-t border-slate-800 p-4 space-y-4 max-h-[80vh] overflow-y-auto animate-in slide-in-from-top-5 duration-200">
            <div className="grid grid-cols-2 gap-2">
              {displayNav.map((item: any) => (
                <div key={item.path} className="space-y-1">
                  <Link
                    to={item.path}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="block px-3 py-2 text-xs font-extrabold bg-slate-800 hover:bg-[#cc0000] rounded-xl transition"
                  >
                    {item.name}
                  </Link>

                  {/* Subcategories list in Mobile Menu */}
                  {item.subCategories && item.subCategories.length > 0 && (
                    <div className="pl-3 space-y-1 border-l-2 border-slate-700">
                      {item.subCategories.map((sub: any) => (
                        <Link
                          key={sub._id || sub.slug}
                          to={`/category/${sub.slug}`}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="block text-[11px] font-bold text-slate-300 hover:text-white py-0.5"
                        >
                          ↳ {sub.nameHindi || sub.name}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Notification Banner */}
      <NotificationBanner />

      {/* Main Outlet */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <Outlet />
      </main>

      {/* Official Dark Slate Footer */}
      <footer className="bg-[#0f172a] text-slate-300 border-t border-slate-800 pt-14 pb-8 mt-16 font-hindi">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-3">
              <div className="h-10 px-2.5 bg-[#800000] rounded-lg flex items-center justify-center border border-[#cc0000]">
                <span className="text-base font-black text-white font-baloo">जन संवाद</span>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              जन संवाद — सटीक, निष्पक्ष और तेज़ हिंदी समाचार। Ethersoftex Pvt Ltd द्वारा संचालित।
            </p>
            <p className="text-xs text-slate-400">ईमेल: ethersoftex@gmail.com</p>
            <p className="text-xs text-slate-400">फोन: +91 9170704141</p>
          </div>

          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">मुख्य श्रेणियां</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/category/national" className="hover:text-white transition">राष्ट्रीय</Link></li>
              <li><Link to="/category/politics" className="hover:text-white transition">राजनीति</Link></li>
              <li><Link to="/category/sports" className="hover:text-white transition">खेलकूद</Link></li>
              <li><Link to="/category/entertainment" className="hover:text-white transition">मनोरंजन</Link></li>
              <li><Link to="/category/technology" className="hover:text-white transition">तकनीक</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">नीति एवं नियम</h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/about" className="hover:text-white transition">हमारे बारे में</Link></li>
              <li><Link to="/contact" className="hover:text-white transition">संपर्क करें</Link></li>
              <li><Link to="/privacy" className="hover:text-white transition">गोपनीयता नीति</Link></li>
              <li><Link to="/terms" className="hover:text-white transition">नियम एवं शर्तें</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-black text-white uppercase tracking-wider mb-4 border-b border-slate-800 pb-2">न्यूज़लेटर साइनअप</h4>
            <form onSubmit={handleNewsletterSubmit} className="flex mb-4">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="ईमेल पता दर्ज करें..."
                className="bg-slate-800 border border-slate-700 text-white text-xs px-3 py-2 rounded-l focus:outline-none w-full"
              />
              <button
                type="submit"
                disabled={isSubmittingNewsletter}
                className="bg-[#cc0000] hover:bg-red-700 text-white text-xs font-bold px-3 py-2 rounded-r transition shrink-0 disabled:opacity-50"
              >
                {isSubmittingNewsletter ? 'प्रतीक्षा...' : 'साइनअप'}
              </button>
            </form>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800 pt-6 text-center text-xs text-slate-500">
          © 2026 जन संवाद — Reliable Reporting | Designed by Ethersoftex Pvt Ltd
        </div>
      </footer>
    </div>
  );
};
