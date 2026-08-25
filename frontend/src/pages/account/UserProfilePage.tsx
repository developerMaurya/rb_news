import React, { useState } from 'react';
import { useAuthStore } from '../../stores/authStore';
import { userApi } from '../../api/user.api';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { toast } from '../../stores/toastStore';
import { User as UserIcon, Save, Mail, Phone, ShieldCheck } from 'lucide-react';
import { SEOHead } from '../../components/common/SEOHead';

export const UserProfilePage: React.FC = () => {
  const { user, setUser } = useAuthStore();

  const [firstName, setFirstName] = useState(user?.firstName || '');
  const [lastName, setLastName] = useState(user?.lastName || '');
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await userApi.updateProfile({
        firstName,
        lastName,
        displayName,
        phone,
        bio,
      });

      if (response.success && response.data) {
        setUser(response.data);
        toast.success('प्रोफाइल विवरण अपडेट हो गया!');
      }
    } catch (err: any) {
      toast.error(err.message || 'प्रोफाइल अपडेट करने में त्रुटि');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6 font-hindi">
      <SEOHead title="प्रोफाइल सेटिंग्स - जन संवाद" />

      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <UserIcon className="w-6 h-6 text-red-600" />
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">आपकी प्रोफाइल विवरण (User Profile)</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">अपनी व्यक्तिगत जानकारी अपडेट करें</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="पहला नाम (First Name)"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            required
          />
          <Input
            label="अंतिम नाम (Last Name)"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
          />
        </div>

        <Input
          label="प्रदर्शित नाम (Display Name)"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">ईमेल पता (Email)</label>
            <div className="relative">
              <input
                type="text"
                value={user?.email || ''}
                disabled
                className="w-full pl-9 pr-4 py-2.5 bg-slate-100 text-slate-500 border border-slate-200 rounded-xl text-xs font-semibold"
              />
              <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">ईमेल परिवर्तित नहीं किया जा सकता</span>
          </div>

          <Input
            label="मोबाइल नंबर (Phone Number)"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="9876543210"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">बायो (Bio / परिचय)</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            rows={3}
            placeholder="अपने बारे में संक्षेप में बताएं..."
            className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isLoading}
          leftIcon={<Save className="w-4 h-4" />}
        >
          प्रोफाइल सहेजें (Save Changes)
        </Button>
      </form>
    </div>
  );
};
