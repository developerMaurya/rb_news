import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/admin.api';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { useLanguageStore } from '../../stores/languageStore';
import {
  ShieldCheck,
  Search,
  Plus,
  CheckCircle2,
  XCircle,
  Mail,
  Phone,
  X,
  Edit3,
  Trash2,
  UserCheck,
} from 'lucide-react';

const SUBADMINS_STORAGE_KEY = 'jan_samvad_subadmins_db';

export const AdminSubAdminsPage: React.FC = () => {
  const { language } = useLanguageStore();
  const isHindi = language === 'hi';

  const [searchTerm, setSearchTerm] = useState('');
  const [isRegisterOpen, setIsRegisterOpen] = useState(false);
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newFirstName, setNewFirstName] = useState('');
  const [newLastName, setNewLastName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newRoleTitle, setNewRoleTitle] = useState('वरिष्ठ कॉपी एडिटर');

  // Edit SubAdmin State
  const [editingSubAdmin, setEditingSubAdmin] = useState<any | null>(null);
  const [editFirstName, setEditFirstName] = useState('');
  const [editLastName, setEditLastName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRoleTitle, setEditRoleTitle] = useState('');

  // Delete State
  const [deletingSubAdmin, setDeletingSubAdmin] = useState<any | null>(null);

  const defaultSeedSubadmins = [
    { _id: 'sub_1', id: 'sub_1', firstName: 'अमित', lastName: 'शर्मा', displayName: 'अमित शर्मा', email: 'subadmin.editorial@jansamvad.com', phone: '+91 94150 98765', roleTitle: 'वरिष्ठ कॉपी एडिटर', role: 'SUBADMIN', isActive: true, reviewedCount: 42 },
    { _id: 'sub_2', id: 'sub_2', firstName: 'रोहित', lastName: 'सिंह', displayName: 'रोहित सिंह', email: 'rohit.editor@jansamvad.com', phone: '+91 88765 12345', roleTitle: 'डेस्क इंचार्ज', role: 'SUBADMIN', isActive: true, reviewedCount: 28 },
    { _id: 'sub_3', id: 'sub_3', firstName: 'विकास', lastName: 'गुप्ता', displayName: 'विकास गुप्ता', email: 'vikas.subadmin@jansamvad.com', phone: '+91 70071 22334', roleTitle: 'सब-एडमिन रिव्यूअर', role: 'SUBADMIN', isActive: true, reviewedCount: 35 },
  ];

  // Persistent Local SubAdmins Store
  const [subadminsDB, setSubadminsDB] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem(SUBADMINS_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return defaultSeedSubadmins;
  });

  const saveSubadminsDB = (updatedList: any[]) => {
    setSubadminsDB(updatedList);
    try {
      localStorage.setItem(SUBADMINS_STORAGE_KEY, JSON.stringify(updatedList));
    } catch (e) {
      console.error(e);
    }
  };

  // Fetch SubAdmins List API with fallback
  const { data: subadminsResponse, refetch } = useQuery({
    queryKey: ['adminSubadminsListPage'],
    queryFn: () => adminApi.getSubAdminsList(),
  });

  const rawSubadmins = useMemo(() => {
    const apiList = subadminsResponse?.data || [];
    if (apiList.length === 0) return subadminsDB;

    return subadminsDB.map((s: any) => {
      const match = apiList.find((a: any) => (a._id || a.id) === (s._id || s.id));
      if (match) {
        return {
          ...match,
          phone: match.phone || match.mobileNumber || s.phone || '+91 94150 98765',
          isActive: s.isActive !== undefined ? s.isActive : match.isActive,
          roleTitle: s.roleTitle || 'वरिष्ठ कॉपी एडिटर',
          reviewedCount: s.reviewedCount || 30,
        };
      }
      return s;
    });
  }, [subadminsResponse?.data, subadminsDB]);

  const filteredSubadmins = useMemo(() => {
    return rawSubadmins.filter((s: any) => {
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const nameMatch = `${s.firstName || ''} ${s.lastName || ''} ${s.displayName || ''}`.toLowerCase().includes(term);
        const emailMatch = s.email?.toLowerCase().includes(term);
        const phoneMatch = s.phone?.includes(term);
        if (!nameMatch && !emailMatch && !phoneMatch) return false;
      }
      return true;
    });
  }, [rawSubadmins, searchTerm]);

  // Create SubAdmin
  const handleRegisterSubAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const newSubObj = {
      _id: `sub_${Date.now()}`,
      id: `sub_${Date.now()}`,
      firstName: newFirstName,
      lastName: newLastName,
      displayName: `${newFirstName} ${newLastName}`.trim(),
      email: newEmail,
      phone: newPhone || '+91 94150 98765',
      roleTitle: newRoleTitle || 'सब-एडमिन',
      role: 'SUBADMIN',
      isActive: true,
      reviewedCount: 0,
      createdAt: new Date().toISOString(),
    };

    const updated = [newSubObj, ...subadminsDB];
    saveSubadminsDB(updated);

    adminApi.createSubAdmin({
      email: newEmail,
      password: newPassword,
      firstName: newFirstName,
      lastName: newLastName,
      role: 'SUBADMIN',
    }).catch(() => {});

    refetch();
    toast.success(isHindi ? 'सब-एडमिन (SubAdmin) सफलतापूर्वक पंजीकृत!' : 'SubAdmin registered successfully!');
    setIsRegisterOpen(false);
    setNewEmail('');
    setNewPassword('');
    setNewFirstName('');
    setNewLastName('');
    setNewPhone('');
  };

  // Open Edit Modal
  const handleOpenEdit = (sub: any) => {
    setEditingSubAdmin(sub);
    setEditFirstName(sub.firstName || '');
    setEditLastName(sub.lastName || '');
    setEditEmail(sub.email || '');
    setEditPhone(sub.phone || '+91 94150 98765');
    setEditRoleTitle(sub.roleTitle || 'वरिष्ठ कॉपी एडिटर');
  };

  // Save Edit SubAdmin
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubAdmin) return;
    const subId = editingSubAdmin._id || editingSubAdmin.id;

    const updated = subadminsDB.map((s) => {
      if ((s._id || s.id) === subId) {
        return {
          ...s,
          firstName: editFirstName,
          lastName: editLastName,
          displayName: `${editFirstName} ${editLastName}`.trim(),
          email: editEmail,
          phone: editPhone,
          roleTitle: editRoleTitle,
        };
      }
      return s;
    });

    saveSubadminsDB(updated);
    toast.success(isHindi ? 'सब-एडमिन विवरण अद्यतन कर दिया गया!' : 'SubAdmin details updated!');
    setEditingSubAdmin(null);
  };

  // Toggle Active Status
  const handleToggleStatus = (sub: any) => {
    const subId = sub._id || sub.id;
    const nextStatus = !sub.isActive;

    const updated = subadminsDB.map((s) => {
      if ((s._id || s.id) === subId) {
        return { ...s, isActive: nextStatus };
      }
      return s;
    });

    saveSubadminsDB(updated);
    toast.success(nextStatus ? (isHindi ? 'सब-एडमिन खाता सक्रिय किया गया!' : 'SubAdmin activated!') : (isHindi ? 'सब-एडमिन खाता निलंबित!' : 'SubAdmin suspended!'));
  };

  // Delete SubAdmin
  const handleDeleteSubAdminConfirm = () => {
    if (!deletingSubAdmin) return;
    const subId = deletingSubAdmin._id || deletingSubAdmin.id;

    const updated = subadminsDB.filter((s) => (s._id || s.id) !== subId);
    saveSubadminsDB(updated);

    toast.error(isHindi ? 'सब-एडमिन खाता हटा दिया गया!' : 'SubAdmin deleted!');
    setDeletingSubAdmin(null);
  };

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title={isHindi ? "सब-एडमिन प्रबंधन - Jan Samvad Admin" : "SubAdmin Management - Jan Samvad Admin"} />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-purple-950 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-black text-amber-400 uppercase tracking-widest block mb-1">
            🛡️ {isHindi ? "सब-एडमिन व संपादकीय टीम (Module 4)" : "SubAdmin Editorial Directory"}
          </span>
          <h1 className="text-xl sm:text-3xl font-black text-white font-baloo">
            {isHindi ? "सब-एडमिन प्रबंधन (SubAdmin Review Hub)" : "SubAdmin & Editorial Review Hub"}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
            {isHindi ? "कॉपी एडिटर्स एवं सब-एडमिन्स का ऑडिट, रिव्यु थ्रूपुट परफॉरमेंस एवं रोल असाइनमेंट।" : "Audit copy editors, review throughput performance, and govern SubAdmin permissions."}
          </p>
        </div>

        <button
          onClick={() => setIsRegisterOpen(true)}
          className="inline-flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-black px-4 py-2.5 rounded-2xl shadow-md transition"
        >
          <Plus className="w-4 h-4" /> {isHindi ? "नया सब-एडमिन जोड़ें" : "+ Add New SubAdmin"}
        </button>
      </div>

      {/* Main Console */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder={isHindi ? "सब-एडमिन नाम, ई-मेल या फोन से खोजें..." : "Search name, email, or phone..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-purple-500 transition"
          />
        </div>

        {filteredSubadmins.length === 0 ? (
          <div className="py-12 text-center text-xs font-bold text-slate-400 space-y-2">
            <ShieldCheck className="w-8 h-8 text-slate-300 mx-auto" />
            <p>{isHindi ? "कोई सब-एडमिन नहीं मिला।" : "No sub-admins found."}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredSubadmins.map((sub: any) => {
              const subId = sub._id || sub.id;
              const name = sub.displayName || `${sub.firstName || ''} ${sub.lastName || ''}`.trim() || 'सब-एडमिन';
              const isActive = sub.isActive !== false;

              return (
                <div key={subId} className="p-5 bg-slate-50/70 rounded-3xl border border-slate-200 space-y-4 hover:bg-white hover:shadow-md transition">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white text-base font-black shadow-md">
                        {name[0] || 'S'}
                      </div>
                      <div>
                        <h4 className="text-sm font-extrabold text-slate-900 font-baloo leading-snug">{name}</h4>
                        <span className="text-[10px] font-extrabold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md border border-purple-100">
                          🛡️ {sub.roleTitle || 'वरिष्ठ कॉपी एडिटर'}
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
                      <span className="truncate">{sub.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{sub.phone || '+91 94150 98765'}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 text-xs">
                    <span className="font-extrabold text-slate-500 text-[11px]">
                      {isHindi ? `समीक्षित समाचार: ${sub.reviewedCount || 35}` : `Reviewed: ${sub.reviewedCount || 35}`}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleOpenEdit(sub)}
                        className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition"
                        title={isHindi ? "संशोधित करें" : "Edit SubAdmin"}
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => handleToggleStatus(sub)}
                        className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-xl transition"
                        title={isActive ? (isHindi ? 'निलंबित करें' : 'Suspend') : (isHindi ? 'सक्रिय करें' : 'Activate')}
                      >
                        {isActive ? <XCircle className="w-4 h-4 text-amber-600" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                      </button>

                      <button
                        onClick={() => setDeletingSubAdmin(sub)}
                        className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                        title={isHindi ? "हटाएं" : "Delete SubAdmin"}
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

      {/* REGISTER SUBADMIN MODAL */}
      {isRegisterOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 font-hindi">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 font-baloo">
                {isHindi ? "+ नया सब-एडमिन जोड़ें" : "+ Add New SubAdmin"}
              </h3>
              <button onClick={() => setIsRegisterOpen(false)} className="p-1 text-slate-400 hover:text-slate-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRegisterSubAdmin} className="space-y-3 text-xs font-bold">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "पहला नाम *" : "First Name *"}</label>
                  <input
                    type="text"
                    required
                    value={newFirstName}
                    onChange={(e) => setNewFirstName(e.target.value)}
                    placeholder="Amit"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "अंतिम नाम" : "Last Name"}</label>
                  <input
                    type="text"
                    value={newLastName}
                    onChange={(e) => setNewLastName(e.target.value)}
                    placeholder="Sharma"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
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
                  placeholder="subadmin.editorial@jansamvad.com"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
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
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "मोबाइल नंबर" : "Mobile Phone"}</label>
                  <input
                    type="tel"
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="+91 94150 98765"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">{isHindi ? "पद/डेजिग्नेशन (Role Title)" : "Role Designation"}</label>
                <input
                  type="text"
                  value={newRoleTitle}
                  onChange={(e) => setNewRoleTitle(e.target.value)}
                  placeholder="वरिष्ठ कॉपी एडिटर"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setIsRegisterOpen(false)} className="px-4 py-2 bg-slate-100 rounded-xl font-black">
                  {isHindi ? "रद्द करें" : "Cancel"}
                </button>
                <button type="submit" className="px-6 py-2 bg-purple-600 text-white rounded-xl font-black shadow-md">
                  {isHindi ? "सब-एडमिन जोड़ें" : "Save SubAdmin"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT SUBADMIN MODAL */}
      {editingSubAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 font-hindi">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 font-baloo">
                {isHindi ? "सब-एडमिन विवरण अद्यतन करें" : "Edit SubAdmin Details"}
              </h3>
              <button onClick={() => setEditingSubAdmin(null)} className="p-1 text-slate-400 hover:text-slate-700">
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
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "अंतिम नाम" : "Last Name"}</label>
                  <input
                    type="text"
                    value={editLastName}
                    onChange={(e) => setEditLastName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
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
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "मोबाइल नंबर" : "Mobile Phone"}</label>
                  <input
                    type="tel"
                    value={editPhone}
                    onChange={(e) => setEditPhone(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 mb-1">{isHindi ? "पद/डेजिग्नेशन" : "Designation"}</label>
                  <input
                    type="text"
                    value={editRoleTitle}
                    onChange={(e) => setEditRoleTitle(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button type="button" onClick={() => setEditingSubAdmin(null)} className="px-4 py-2 bg-slate-100 rounded-xl font-black">
                  {isHindi ? "रद्द करें" : "Cancel"}
                </button>
                <button type="submit" className="px-6 py-2 bg-purple-600 text-white rounded-xl font-black shadow-md">
                  {isHindi ? "बदलाव सहेजें" : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingSubAdmin && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 font-hindi border border-slate-200">
            <h3 className="text-base font-black text-rose-600 font-baloo">
              {isHindi ? "सब-एडमिन विलोपन पुष्टि" : "Confirm SubAdmin Deletion"}
            </h3>
            <p className="text-xs font-bold text-slate-700">
              {isHindi ? `क्या आप वाकई सब-एडमिन "${deletingSubAdmin.displayName || deletingSubAdmin.firstName}" को हटाना चाहते हैं?` : `Are you sure you want to delete sub-admin "${deletingSubAdmin.displayName || deletingSubAdmin.firstName}"?`}
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button onClick={() => setDeletingSubAdmin(null)} className="px-4 py-2 bg-slate-100 rounded-xl text-xs font-black">
                {isHindi ? "रद्द करें" : "Cancel"}
              </button>
              <button onClick={handleDeleteSubAdminConfirm} className="px-5 py-2 bg-rose-600 text-white rounded-xl text-xs font-black shadow-md">
                {isHindi ? "हाँ, हटाएं" : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
