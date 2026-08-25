import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { authApi } from '../../api/auth.api';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { toast } from '../../stores/toastStore';
import { UserPlus } from 'lucide-react';

export const RegisterPage: React.FC = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !email || !password) {
      setErrorMsg('कृपया सभी आवश्यक फ़ील्ड भरें।');
      return;
    }

    setIsLoading(true);
    setErrorMsg('');

    try {
      const response = await authApi.register({
        firstName,
        lastName,
        username: username || firstName.toLowerCase() + Math.floor(Math.random() * 1000),
        email,
        password,
        phone,
      });

      if (response.success && response.data) {
        const { user, accessToken, refreshToken } = response.data;
        setAuth(user, accessToken, refreshToken);
        toast.success('पंजीकरण सफल रहा!');
        navigate('/');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'पंजीकरण विफल रहा। पुनः प्रयास करें।');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="text-center mb-4">
        <h2 className="text-2xl font-black text-gray-900">नया खाता बनाएं</h2>
        <p className="text-xs text-gray-500 mt-1">जन संवाद समाचार परिवार से जुड़ें</p>
      </div>

      {errorMsg && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-xs font-semibold text-red-700">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        <Input
          label="पहला नाम"
          value={firstName}
          onChange={(e) => setFirstName(e.target.value)}
          placeholder="राहुल"
          required
        />
        <Input
          label="अंतिम नाम"
          value={lastName}
          onChange={(e) => setLastName(e.target.value)}
          placeholder="शर्मा"
        />
      </div>

      <Input
        label="यूज़रनेम (Username)"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        placeholder="rahulsharma"
      />

      <Input
        label="ईमेल पता"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="rahul@example.com"
        required
      />

      <Input
        label="मोबाइल नंबर (वैकल्पिक)"
        type="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        placeholder="9876543210"
      />

      <Input
        label="पासवर्ड (कम से कम 8 अक्षर)"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="••••••••"
        required
      />

      <Button
        type="submit"
        variant="primary"
        size="lg"
        isLoading={isLoading}
        leftIcon={<UserPlus className="w-4 h-4" />}
        className="w-full mt-2"
      >
        पंजीकरण करें
      </Button>

      <div className="text-center text-xs text-gray-600 pt-3 border-t border-gray-100">
        पहले से खाता मौजूद है?{' '}
        <Link to="/login" className="font-bold text-red-600 hover:underline">
          लॉग इन करें
        </Link>
      </div>
    </form>
  );
};
