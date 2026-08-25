import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { authApi } from '../../api/auth.api';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { toast } from '../../stores/toastStore';
import { LogIn, Eye, EyeOff, ShieldCheck, Edit3, Mic, User as UserIcon } from 'lucide-react';
import { SystemRoles } from '../../types';

export const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { setAuth } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  const from = (location.state as any)?.from?.pathname || '/';

  const redirectByRole = (user: any) => {
    const roles: string[] = user.roleCodes || [user.role || 'user'];
    const primaryRole = roles[0]?.toLowerCase() || 'user';

    if (primaryRole.includes('admin') || primaryRole.includes('super_admin')) {
      navigate('/dashboard/admin', { replace: true });
    } else if (primaryRole.includes('subadmin') || primaryRole.includes('editor')) {
      navigate('/dashboard/subadmin', { replace: true });
    } else if (primaryRole.includes('reporter')) {
      navigate('/dashboard/reporter', { replace: true });
    } else {
      navigate('/dashboard/user', { replace: true });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg('कृपया ईमेल और पासवर्ड दोनों दर्ज करें।');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const response = await authApi.login({ email, password });
      if (response.success && response.data) {
        const token = response.data.token || (response.data as any).accessToken;
        let user = response.data.user;

        if (!user && token) {
          try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const decoded = JSON.parse(window.atob(base64));
            user = {
              id: decoded.userId || decoded.id || 'user_id',
              displayName: decoded.displayName || decoded.email || 'यूजर',
              email: decoded.email || '',
              roleCodes: decoded.roleCodes || ['USER'],
              status: decoded.status || 'ACTIVE',
            };
          } catch {
            user = { id: 'user_id', displayName: 'पाठक', email: '', roleCodes: ['USER'], status: 'ACTIVE' };
          }
        }

        setAuth(user, token, response.data.refreshToken || '');
        toast.success(`लॉग इन सफल रहा (${user?.displayName || user?.firstName || 'यूजर'})`);
        redirectByRole(user);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'लॉग इन विफल रहा। ईमेल या पासवर्ड की जांच करें।');
      toast.error('लॉग इन विफल');
    } finally {
      setIsLoading(false);
    }
  };

  const fillQuickDemoLogin = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="space-y-6 font-hindi max-w-md mx-auto">
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-md space-y-4">
        <div className="text-center mb-4">
          <h2 className="text-2xl font-black text-slate-900 font-baloo">जन संवाद - 4-रोल पोर्टल लॉग इन</h2>
          <p className="text-xs text-slate-500 mt-1">अपने रोल (Admin, SubAdmin, Reporter, Reader) के साथ प्रवेश करें</p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs font-semibold text-red-700">
            {errorMsg}
          </div>
        )}

        <Input
          label="ईमेल पता (Email)"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="user@jansamvad.com"
          required
        />

        <div className="relative">
          <Input
            label="पासवर्ड (Password)"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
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

        <div className="flex items-center justify-between text-xs pt-1">
          <Link to="/forgot-password" className="font-bold text-[#cc0000] hover:underline">
            पासवर्ड भूल गए?
          </Link>
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          isLoading={isLoading}
          leftIcon={<LogIn className="w-4 h-4" />}
          className="w-full mt-2"
        >
          लॉग इन करें
        </Button>
      </form>

      {/* Quick 4-Role Demo Login Buttons */}
      <div className="bg-slate-900 text-white p-4 rounded-3xl space-y-2 border border-slate-800 shadow-md">
        <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider block text-center">
          ⚡ 4-रोल परीक्षण क्रेडेंशियल (Click to Fill Credentials):
        </span>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            onClick={() => fillQuickDemoLogin('admin@jansamvad.com', 'Admin@123456')}
            className="bg-slate-800 hover:bg-slate-700 p-2.5 rounded-xl border border-slate-700 text-left flex items-center gap-1.5 transition"
          >
            <ShieldCheck className="w-4 h-4 text-red-500 shrink-0" />
            <div>
              <span className="font-black text-white block leading-tight">Admin</span>
              <span className="text-[10px] text-slate-400">Admin@123456</span>
            </div>
          </button>

          <button
            onClick={() => fillQuickDemoLogin('subadmin@jansamvad.com', 'Subadmin@123456')}
            className="bg-slate-800 hover:bg-slate-700 p-2.5 rounded-xl border border-slate-700 text-left flex items-center gap-1.5 transition"
          >
            <Edit3 className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <span className="font-black text-white block leading-tight">SubAdmin</span>
              <span className="text-[10px] text-slate-400">Subadmin@123456</span>
            </div>
          </button>

          <button
            onClick={() => fillQuickDemoLogin('reporter@jansamvad.com', 'Reporter@123456')}
            className="bg-slate-800 hover:bg-slate-700 p-2.5 rounded-xl border border-slate-700 text-left flex items-center gap-1.5 transition"
          >
            <Mic className="w-4 h-4 text-blue-400 shrink-0" />
            <div>
              <span className="font-black text-white block leading-tight">Reporter</span>
              <span className="text-[10px] text-slate-400">Reporter@123456</span>
            </div>
          </button>

          <button
            onClick={() => fillQuickDemoLogin('user@jansamvad.com', 'User@123456')}
            className="bg-slate-800 hover:bg-slate-700 p-2.5 rounded-xl border border-slate-700 text-left flex items-center gap-1.5 transition"
          >
            <UserIcon className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <span className="font-black text-white block leading-tight">User / Reader</span>
              <span className="text-[10px] text-slate-400">User@123456</span>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
};
