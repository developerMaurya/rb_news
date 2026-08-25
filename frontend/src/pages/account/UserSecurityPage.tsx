import React, { useState } from 'react';
import { authApi } from '../../api/auth.api';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { toast } from '../../stores/toastStore';
import { Shield, Eye, EyeOff, KeyRound } from 'lucide-react';
import { SEOHead } from '../../components/common/SEOHead';

export const UserSecurityPage: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      toast.error('कृपया सभी आवश्यक फ़ील्ड भरें');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('नया पासवर्ड और पुष्टि पासवर्ड समान होने चाहिए');
      return;
    }
    if (newPassword.length < 6) {
      toast.error('पासवर्ड कम से कम 6 अक्षरों का होना चाहिए');
      return;
    }

    setIsLoading(true);

    try {
      await authApi.changePassword({ currentPassword, newPassword });
      toast.success('पासवर्ड सफलतापूर्वक बदल दिया गया!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      toast.error(err.message || 'पासवर्ड बदलने में त्रुटि हुई। वर्तमान पासवर्ड जांचें।');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6 font-hindi">
      <SEOHead title="सुरक्षा एवं पासवर्ड - जन संवाद" />

      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <Shield className="w-6 h-6 text-red-600" />
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">सुरक्षा एवं पासवर्ड (Security)</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">अपना खाता पासवर्ड बदलें</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-lg">
        <div className="relative">
          <Input
            label="वर्तमान पासवर्ड (Current Password)"
            type={showPassword ? 'text' : 'password'}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            placeholder="••••••••"
            required
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-[38px] text-slate-400 hover:text-slate-600 p-1"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>

        <Input
          label="नया पासवर्ड (New Password)"
          type={showPassword ? 'text' : 'password'}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="••••••••"
          required
        />

        <Input
          label="नया पासवर्ड पुनः दर्ज करें (Confirm New Password)"
          type={showPassword ? 'text' : 'password'}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="••••••••"
          required
        />

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isLoading}
          leftIcon={<KeyRound className="w-4 h-4" />}
        >
          पासवर्ड अपडेट करें (Change Password)
        </Button>
      </form>
    </div>
  );
};
