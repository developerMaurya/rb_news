import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { adminApi } from '../../api/admin.api';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { Shield, KeyRound, User, Save, Lock } from 'lucide-react';

export const AdminProfilePage: React.FC = () => {
  const { user } = useAuthStore();
  const [firstName, setFirstName] = useState(user?.firstName || 'Chief');
  const [lastName, setLastName] = useState(user?.lastName || 'Admin');
  const [phone, setPhone] = useState(user?.phone || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isChangingPass, setIsChangingPass] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    try {
      const res = await adminApi.updateAdminProfile({ firstName, lastName, phone });
      if (res.success) {
        toast.success('एडमिन प्रोफाइल विवरण अपडेट कर दिए गए!');
      }
    } catch (err: any) {
      toast.error(err.message || 'प्रोफ़ाइल अपडेट में त्रुटि।');
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsChangingPass(true);
    try {
      const res = await adminApi.updateAdminPassword({ currentPassword, newPassword });
      if (res.success) {
        toast.success('पासवर्ड सफलतापूर्वक बदल दिया गया है!');
        setCurrentPassword('');
        setNewPassword('');
      }
    } catch (err: any) {
      toast.error(err.message || 'पासवर्ड बदलने में त्रुटि।');
    } finally {
      setIsChangingPass(false);
    }
  };

  return (
    <div className="space-y-6 font-hindi max-w-4xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title="एडमिन प्रोफाइल व सुरक्षा (Admin Profile & Security) - Jan Samvad Admin" />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 rounded-3xl p-6 sm:p-8 text-white shadow-md">
        <span className="text-xs font-black text-red-400 uppercase tracking-widest block mb-1">
          ⚙️ एडमिन प्रोफाइल व सुरक्षा सेटिंग्स (Module 17)
        </span>
        <h1 className="text-xl sm:text-3xl font-black text-white font-baloo">
          मास्टर एडमिन अकाउंट सेटिंग्स
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
          चीफ एडिटर प्रोफ़ाइल विवरण, अवतार एवं पासवर्ड परिवर्तन।
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Info Form */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 font-hindi">
          <h2 className="text-base font-black text-slate-900 font-baloo flex items-center gap-2 border-b border-slate-100 pb-3">
            <User className="w-5 h-5 text-red-600" />
            व्यक्तिगत विवरण (Profile Details)
          </h2>

          <form onSubmit={handleUpdateProfile} className="space-y-3 text-xs font-bold">
            <div>
              <label className="block text-slate-700 mb-1">पहला नाम (First Name)</label>
              <input
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1">अंतिम नाम (Last Name)</label>
              <input
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1">मोबाइल नंबर (Phone)</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSavingProfile}
              className="w-full py-2.5 bg-red-600 hover:bg-red-500 text-white rounded-xl font-black shadow-md flex items-center justify-center gap-1.5 pt-2"
            >
              <Save className="w-4 h-4" />
              <span>{isSavingProfile ? 'सहेज रहे हैं...' : 'विवरण सहेजें'}</span>
            </button>
          </form>
        </div>

        {/* Change Password Form */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4 font-hindi">
          <h2 className="text-base font-black text-slate-900 font-baloo flex items-center gap-2 border-b border-slate-100 pb-3">
            <Lock className="w-5 h-5 text-red-600" />
            सुरक्षा व पासवर्ड बदलें (Security)
          </h2>

          <form onSubmit={handleChangePassword} className="space-y-3 text-xs font-bold">
            <div>
              <label className="block text-slate-700 mb-1">वर्तमान पासवर्ड (Current Password)</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-slate-700 mb-1">नया पासवर्ड (New Password)</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
              />
            </div>

            <button
              type="submit"
              disabled={isChangingPass}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-black shadow-md flex items-center justify-center gap-1.5 pt-2"
            >
              <KeyRound className="w-4 h-4" />
              <span>{isChangingPass ? 'बदल रहे हैं...' : 'पासवर्ड अपडेट करें'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
