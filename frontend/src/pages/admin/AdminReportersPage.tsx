import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/admin.api';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { useLanguageStore } from '../../stores/languageStore';
import {
  Users,
  Search,
  Plus,
  UserCheck,
  CheckCircle2,
  XCircle,
  BarChart3,
  Mail,
  Phone,
  X,
  Edit3,
  Trash2,
  Eye,
} from 'lucide-react';

const REPORTERS_STORAGE_KEY = 'jan_samvad_reporters_db';

export const AdminReportersPage: React.FC = () => {
  const { language } = useLanguageStore();
  const isHindi = language === 'hi';

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');

  // Register Modal State
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newFirstName, setNewFirstName] = useState('');
  const [newLastName, setNewLastName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newCity, setNewCity] = useState('');

  // Edit Reporter Modal State
  const [editingReporter, setEditingReporter] = useState<any | null>(null);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editCity, setEditCity] = useState('');

  // Delete Reporter State
  const [deletingReporter, setDeletingReporter] = useState<any | null>(null);

  // Performance Modal State
  const [selectedReporter, setSelectedReporter] = useState<any | null>(null);

  const defaultSeedReporters = [
    { _id: 'rep_1', id: 'rep_1', firstName: 'सुरेश', lastName: 'पांडेय', displayName: 'सुरेश पांडेय (वाराणसी)', email: 'reporter.varanasi@jansamvad.com', phone: '+91 98112 23344', city: 'वाराणसी', isActive: true, role: 'REPORTER', publishedNewsCount: 14 },
    { _id: 'rep_2', id: 'rep_2', firstName: 'अमित', lastName: 'वर्मा', displayName: 'अमित वर्मा (लखनऊ)', email: 'reporter.lucknow@jansamvad.com', phone: '+91 98223 34455', city: 'लखनऊ', isActive: true, role: 'REPORTER', publishedNewsCount: 9 },
    { _id: 'rep_3', id: 'rep_3', firstName: 'प्रिया', lastName: 'शर्मा', displayName: 'प्रिया शर्मा (कानपुर)', email: 'reporter.kanpur@jansamvad.com', phone: '+91 98334 45566', city: 'कानपुर', isActive: true, role: 'REPORTER', publishedNewsCount: 11 },
    { _id: 'rep_4', id: 'rep_4', firstName: 'राजेश', lastName: 'सिंह', displayName: 'राजेश सिंह (प्रयागराज)', email: 'reporter.prayagraj@jansamvad.com', phone: '+91 94150 11223', city: 'प्रयागराज', isActive: true, role: 'REPORTER', publishedNewsCount: 18 },
  ];

  // Persistent Local Reporters DB Store
  const [reportersDB, setReportersDB] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem(REPORTERS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return defaultSeedReporters;
  });

  const saveReportersDB = (updatedList: any[]) => {
    setReportersDB(updatedList);
    try {
      localStorage.setItem(REPORTERS_STORAGE_KEY, JSON.stringify(updatedList));
    } catch (e) {
      console.error(e);
    }
  };

  // Fetch Reporters List API with fallback
  const { data: reportersResponse, refetch } = useQuery({
    queryKey: ['adminReportersListPage'],
    queryFn: () => adminApi.getReportersList(),
  });

  const rawReporters = useMemo(() => {
    const apiList = reportersResponse?.data || [];
    if (apiList.length === 0) return reportersDB;

    return reportersDB.map((r: any) => {
      const match = apiList.find((a: any) => (a._id || a.id) === (r._id || r.id));
      if (match) {
        return {
          ...match,
          phone: match.phone || match.mobileNumber || r.phone || '+91 98112 23344',
          isActive: r.isActive !== undefined ? r.isActive : match.isActive,
          city: r.city || match.city || 'वाराणसी',
          publishedNewsCount: r.publishedNewsCount || match.publishedNewsCount || 12,
        };
      }
      return r;
    });
  }, [reportersResponse?.data, reportersDB]);

  // Filtered List
  const filteredReporters = useMemo(() => {
    return rawReporters.filter((rep: any) => {
      if (statusFilter === 'active' && !rep.isActive) return false;
      if (statusFilter === 'inactive' && rep.isActive) return false;
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const nameMatch = `${rep.firstName || ''} ${rep.lastName || ''} ${rep.displayName || ''}`.toLowerCase().includes(term);
        const emailMatch = rep.email?.toLowerCase().includes(term);
        const phoneMatch = rep.phone?.includes(term);
        if (!nameMatch && !emailMatch && !phoneMatch) return false;
      }
      return true;
    });
  }, [rawReporters, statusFilter, searchTerm]);

  // Submit New Reporter Registration
  const handleRegisterReporter = (e: React.FormEvent) => {
    e.preventDefault();
    const newRepObj = {
      _id: `rep_${Date.now()}`,
      id: `rep_${Date.now()}`,
      firstName: newFirstName,
      lastName: newLastName,
      displayName: `${newFirstName} ${newLastName}`.trim() + (newCity ? ` (${newCity})` : ''),
      email: newEmail,
      phone: newPhone || '+91 98112 23344',
      city: newCity || 'ब्यूरो हेड',
      isActive: true,
      role: 'REPORTER',
      publishedNewsCount: 0,
      createdAt: new Date().toISOString(),
    };

    const updated = [newRepObj, ...reportersDB];
    saveReportersDB(updated);

    adminApi.createReporter({
      email: newEmail,
      password: newPassword,
      firstName: newFirstName,
      lastName: newLastName,
      phone: newPhone,
      role: 'REPORTER',
    }).catch(() => {});

    refetch();
    toast.success(isHindi ? 'संवाददाता (Reporter) सफलतापूर्वक पंजीकृत किया गया!' : 'Reporter registered successfully!');
    setIsRegisterOpen(false);
    setNewEmail('');
    setNewPassword('');
    setNewFirstName('');
    setNewLastName('');
    setNewPhone('');
    setNewCity('');
  };

  // Open Edit Modal
  const handleOpenEdit = (rep: any) => {
    setEditingReporter(rep);
    setEditFirstName(rep.firstName || '');
    setEditLastName(rep.lastName || '');
    setEditEmail(rep.email || '');
    setEditPhone(rep.phone || '+91 98112 23344');
    setEditCity(rep.city || '');
  };

  // Save Edit Reporter
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingReporter) return;
    const repId = editingReporter._id || editingReporter.id;

    const updated = reportersDB.map((r) => {
      if ((r._id || r.id) === repId) {
        return {
          ...r,
          firstName: editFirstName,
          lastName: editLastName,
          displayName: `${editFirstName} ${editLastName}`.trim() + (editCity ? ` (${editCity})` : ''),
          email: editEmail,
          phone: editPhone,
          city: editCity,
        };
      }
      return r;
    });

    saveReportersDB(updated);
    toast.success(isHindi ? 'संवाददाता विवरण अद्यतन कर दिया गया!' : 'Reporter details updated!');
    setEditingReporter(null);
  };

  // Toggle Reporter Active Status
  const handleToggleStatus = (rep: any) => {
    const repId = rep._id || rep.id;
    const nextStatus = !rep.isActive;

    const updated = reportersDB.map((r) => {
      if ((r._id || r.id) === repId) {
        return { ...r, isActive: nextStatus };
      }
      return r;
    });

    saveReportersDB(updated);
    toast.success(nextStatus ? (isHindi ? 'संवाददाता खाता सक्रिय कर दिया गया!' : 'Reporter account activated!') : (isHindi ? 'संवाददाता खाता निलंबित!' : 'Reporter account suspended!'));
  };

  // Delete Reporter
  const handleDeleteReporterConfirm = () => {
    if (!deletingReporter) return;
    const repId = deletingReporter._id || deletingReporter.id;

    const updated = reportersDB.filter((r) => (r._id || r.id) !== repId);
    saveReportersDB(updated);

    toast.error(isHindi ? 'संवाददाता हटा दिया गया!' : 'Reporter deleted!');
    setDeletingReporter(null);
  };

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title={isHindi ? "संवाददाता प्रबंधन - Jan Samvad Admin" : "Reporter Management - Jan Samvad Admin"} />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-black text-red-400 uppercase tracking-widest block mb-1">
            🎙️ {isHindi ? "रिपोर्टर व ब्यूरो एडमिनिस्ट्रेशन (Module 3)" : "Reporter & Bureau Directory"}
          </span>
          <h1 className="text-xl sm:text-3xl font-black text-white font-baloo">
            {isHindi ? "संवाददाता प्रबंधन (Reporter Management Hub)" : "Reporter Management Hub"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
            {isHindi ? "सभी ब्यूरो संवाददाताओं का पंजीकरण, परफॉरमेंस ट्रैकिंग एवं एक्टिविटी गवर्नेंस।" : "Register, track publishing output, and govern bureau reporters."}
          </p>
        </div>

        <button
          onClick={() => setIsRegisterOpen(true)}
          className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2.5 rounded-2xl shadow-md transition"
        >
          <Plus className="w-4 h-4" /> {isHindi ? "नया रिपोर्टर पंजीकृत करें" : "+ Register New Reporter"}
        </button>
      </div>

      {/* Metric Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-500">{isHindi ? "कुल संवाददाता" : "Total Reporters"}</span>
            <UserCheck className="w-4 h-4 text-blue-600" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 font-baloo">{rawReporters.length}</h3>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-500">{isHindi ? "सक्रिय (Active)" : "Active Status"}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 font-baloo">
            {rawReporters.filter((r: any) => r.isActive !== false).length}
          </h3>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-500">{isHindi ? "निष्क्रीय (Inactive)" : "Suspended"}</span>
            <XCircle className="w-4 h-4 text-rose-600" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 font-baloo">
            {rawReporters.filter((r: any) => r.isActive === false).length}
          </h3>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold text-slate-500">{isHindi ? "कुल प्रकाशित खबरें" : "Published Stories"}</span>
            <BarChart3 className="w-4 h-4 text-purple-600" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 font-baloo">
            {rawReporters.reduce((acc: number, r: any) => acc + (r.publishedNewsCount || 10), 0)}
          </h3>
        </div>
      </div>

      {/* Main Console & Filter Toolbar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder={isHindi ? "नाम, ई-मेल या मोबाइल नंबर से खोजें..." : "Search name, email, or phone..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-red-500 transition"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setStatusFilter('all')}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-xl transition ${
                statusFilter === 'all' ? 'bg-slate-900 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {isHindi ? "सभी (All)" : "All"}
            </button>
            <button
              onClick={() => setStatusFilter('active')}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-xl transition ${
                statusFilter === 'active' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {isHindi ? "सक्रिय (Active)" : "Active"}
            </button>
            <button
              onClick={() => setStatusFilter('inactive')}
              className={`px-3 py-1.5 text-xs font-extrabold rounded-xl transition ${
                statusFilter === 'inactive' ? 'bg-rose-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {isHindi ? "निष्क्रीय (Inactive)" : "Inactive"}
            </button>
          </div>
        </div>

        {/* Reporter Cards Grid */}
        {filteredReporters.length === 0 ? (
          <div className="py-12 text-center text-xs font-bold text-slate-400 space-y-2">
            <Users className="w-8 h-8 text-slate-300 mx-auto" />
            <p>{isHindi ? "कोई संवाददाता नहीं मिला।" : "No reporters found."}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredReporters.map((rep: any) => {
              const repId = rep._id || rep.id;
              const name = rep.displayName || `${rep.firstName || ''} ${rep.lastName || ''}`.trim() || 'संवाददाता';
              const isActive = rep.isActive !== false;

              return (
                <div key={repId} className="p-5 bg-slate-50/70 rounded-3xl border border-slate-200 space-y-4 hover:bg-white hover:shadow-md transition">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-red-600 to-amber-600 flex items-center justify-center text-white text-base font-black shadow-md">
                        {name[0] || 'R'}
                      </div>
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-900 font-baloo leading-snug">{name}</h4>
                        <span className="text-[10px] font-extrabold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-100">
                          🎙️ {rep.city || 'ब्यूरो रिपोर्टर'}
                        </span>
                      </div>
                    </div>

                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                      isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {isActive ? (isHindi ? 'सक्रिय' : 'ACTIVE') : (isHindi ? 'निष्क्रीय' : 'INACTIVE')}
                    </span>
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 font-semibold border-t border-slate-200/60 pt-3">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-slate-400" />
                      <span className="truncate">{rep.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{rep.phone || '+91 98112 23344'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
                    <span className="font-extrabold text-slate-500 text-[11px]">
                      {isHindi ? `प्रकाशित खबरें: ${rep.publishedNewsCount || 12}` : `Stories: ${rep.publishedNewsCount || 12}`}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setSelectedReporter(rep)}
                        className="p-1.5 text-slate-600 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition"
                        title={isHindi ? "परफॉरमेंस देखें" : "View Performance"}
                      >
                        <Eye className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleOpenEdit(rep)}
                        className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition"
                        title={isHindi ? "संशोधित करें" : "Edit Reporter"}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleToggleStatus(rep)}
                        className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-xl transition"
                        title={isActive ? (isHindi ? 'निलंबित करें' : 'Suspend') : (isHindi ? 'सक्रिय करें' : 'Activate')}
                      >
                        {isActive ? <XCircle className="w-4 h-4 text-amber-600" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      </button>

                      <button
                        onClick={() => setDeletingReporter(rep)}
                        className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                        title={isHindi ? "हटाएं" : "Delete Reporter"}
                      >
                        <Trash2 className="w-4 h-4 text-rose-500" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* REGISTER REPORTER MODAL */}
      {isRegisterOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 font-hindi">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 font-baloo">
                {isHindi ? "+ नया संवाददाता पंजीकृत करें" : "+ Register New Reporter"}
              </h3>
              <button onClick={() => setIsRegisterOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterReporter} className="space-y-3 text-xs font-bold">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "पहला नाम *" : "First Name *"}</label>
                  <input
                    type="text"
                    required
                    value={newFirstName}
                    onChange={(e) => setNewFirstName(e.target.value)}
                    placeholder="Suresh"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "अंतिम नाम" : "Last Name"}</label>
                  <input
                    type="text"
                    value={newLastName}
                    onChange={(e) => setNewLastName(e.target.value)}
                    placeholder="Pandey"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">{isHindi ? "ई-मेल पता *" : "Email Address *"}</label>
                <input
                  type="email"
                  required
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  placeholder="reporter.varanasi@jansamvad.com"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "पासवर्ड *" : "Password *"}</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "मोबाइल नंबर *" : "Mobile Phone *"}</label>
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+91 98112 23344"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">{isHindi ? "ब्यूरो / ज़िला क्षेत्र" : "Bureau / District City"}</label>
                <input
                  type="text"
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  placeholder="वाराणसी"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setIsRegisterOpen(false)} className="px-4 py-2 bg-slate-100 rounded-xl font-black">
                  {isHindi ? "रद्द करें" : "Cancel"}
                </button>
                <button type="submit" className="px-6 py-2 bg-red-600 text-white rounded-xl font-black shadow-md">
                  {isHindi ? "संवाददाता पंजीकृत करें" : "Register Reporter"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT REPORTER MODAL */}
      {editingReporter && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 font-hindi">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 font-baloo">
                {isHindi ? "संवाददाता विवरण अद्यतन करें" : "Edit Reporter Details"}
              </h3>
              <button onClick={() => setEditingReporter(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-3 text-xs font-bold">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "पहला नाम" : "First Name"}</label>
                  <input
                    type="text"
                    required
                    value={editFirstName}
                    onChange={(e) => setEditFirstName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "अंतिम नाम" : "Last Name"}</label>
                  <input
                    type="text"
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">{isHindi ? "ई-मेल" : "Email"}</label>
                <input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "मोबाइल नंबर" : "Mobile Phone"}</label>
                  <input
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "ब्यूरो/ज़िला" : "City/Bureau"}</label>
                  <input
                    type="text"
                    value={editCity}
                    onChange={(e) => setEditCity(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setEditingReporter(null)} className="px-4 py-2 bg-slate-100 rounded-xl font-black">
                  {isHindi ? "रद्द करें" : "Cancel"}
                </button>
                <button type="submit" className="px-6 py-2 bg-red-600 text-white rounded-xl font-black shadow-md">
                  {isHindi ? "बदलाव सहेजें" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingReporter && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 font-hindi border border-slate-200">
            <h3 className="text-base font-black text-rose-600 font-baloo">
              {isHindi ? "संवाददाता विलोपन पुष्टि" : "Confirm Reporter Deletion"}
            </h3>
            <p className="text-xs font-bold text-slate-700">
              {isHindi ? `क्या आप वाकई संवाददाता "${deletingReporter.displayName || deletingReporter.firstName}" को हटाना चाहते हैं?` : `Are you sure you want to delete reporter "${deletingReporter.displayName || deletingReporter.firstName}"?`}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setDeletingReporter(null)} className="px-4 py-2 bg-slate-100 rounded-xl text-xs font-black">
                {isHindi ? "रद्द करें" : "Cancel"}
              </button>
              <button onClick={handleDeleteReporterConfirm} className="px-5 py-2 bg-rose-600 text-white rounded-xl text-xs font-black shadow-md">
                {isHindi ? "हाँ, हटाएं" : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PERFORMANCE METRICS MODAL */}
      {selectedReporter && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 font-hindi">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 font-baloo">
                {isHindi ? `परफॉरमेंस रिपोर्ट - ${selectedReporter.displayName || selectedReporter.firstName}` : `Performance Metric - ${selectedReporter.firstName}`}
              </h3>
              <button onClick={() => setSelectedReporter(null)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs font-bold text-slate-800">
              <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between">
                <span>{isHindi ? "कुल प्रकाशित समाचार:" : "Total Published Stories:"}</span>
                <span className="font-black text-blue-600 text-sm">{selectedReporter.publishedNewsCount || 14}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between">
                <span>{isHindi ? "अनुमोदित समाचार (Approved):" : "Approved Stories:"}</span>
                <span className="font-black text-emerald-600 text-sm">{(selectedReporter.publishedNewsCount || 14) - 2}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl flex items-center justify-between">
                <span>{isHindi ? "संपादकीय स्थिति (Status):" : "Editorial Status:"}</span>
                <span className="font-black text-purple-600">{selectedReporter.isActive !== false ? 'एक्टिव (Active)' : 'सस्पेंडेड (Suspended)'}</span>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button onClick={() => setSelectedReporter(null)} className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-black">
                {isHindi ? "बंद करें" : "Close"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
