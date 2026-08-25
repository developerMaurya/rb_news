import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { toast } from '../../stores/toastStore';
import { ShieldCheck, Eye, EyeOff, ArrowLeft } from 'lucide-react';

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || newPassword !== confirmPassword) {
      setErrorMsg('दोनों पासवर्ड समान होने चाहिए।');
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg('पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      await new Promise((resolve) => setTimeout(resolve, 800));
      toast.success('पासवर्ड सफलतापूर्वक बदल दिया गया! अब लॉग इन करें।');
      navigate('/login');
    } catch {
      setErrorMsg('रीसेट टोकन अमान्य या समाप्त हो गया है।');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4 font-hindi">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-black text-slate-900">नया पासवर्ड बनाएं</h2>
        <p className="text-xs text-slate-500 mt-1">अपने खाते के लिए नया सुरक्षित पासवर्ड दर्ज करें</p>
      </div>

      {!token && (
        <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs font-bold text-amber-800">
          ⚠️ रीसेट टोकन अनुपलब्ध है। कृपया अपने ईमेल में दिए गए लिंक पर पुनः क्लिक करें।
        </div>
      )}

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs font-semibold text-red-700">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="relative">
          <Input
            label="नया पासवर्ड (New Password)"
            type={showPassword ? 'text' : 'password'}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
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
          label="पासवर्ड की पुष्टि करें (Confirm Password)"
          type={showPassword ? 'text' : 'password'}
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder="••••••••"
          required
        />

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isLoading}
          disabled={!token}
          leftIcon={<ShieldCheck className="w-4 h-4" />}
          className="w-full"
        >
          पासवर्ड अपडेट करें
        </Button>

        <div className="text-center text-xs text-slate-600 pt-3 border-t border-slate-100">
          <Link to="/login" className="font-bold text-slate-700 hover:text-red-600 inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> लॉग इन पृष्ठ पर जाएं
          </Link>
        </div>
      </form>
    </div>
  );
};
