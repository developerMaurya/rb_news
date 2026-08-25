import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import { toast } from '../../stores/toastStore';
import { KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react';

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setIsLoading(true);
    try {
      // Simulate/Trigger account recovery flow
      await new Promise((resolve) => setTimeout(resolve, 800));
      setIsSubmitted(true);
      toast.success('पासवर्ड रीसेट लिंक भेज दिया गया है!');
    } catch {
      toast.error('अनुरोध संसाधित नहीं हो सका');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4 font-hindi">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-black text-slate-900">पासवर्ड भूल गए?</h2>
        <p className="text-xs text-slate-500 mt-1">
          अपना पंजीकृत ईमेल दर्ज करें। हम आपको रीसेट निर्देश भेजेंगे।
        </p>
      </div>

      {isSubmitted ? (
        <div className="bg-emerald-50 border border-emerald-200 p-5 rounded-2xl text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <h3 className="text-base font-black text-emerald-900">निर्देश भेज दिए गए हैं</h3>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            यदि <strong>{email}</strong> हमारे सिस्टम में पंजीकृत है, तो आपको पासवर्ड रीसेट लिंक ईमेल प्राप्त होगा।
          </p>
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-red-600 hover:underline pt-2"
          >
            <ArrowLeft className="w-4 h-4" /> लॉग इन पृष्ठ पर लौटें
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="पंजीकृत ईमेल पता (Email)"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="user@jansamvad.com"
            required
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            leftIcon={<KeyRound className="w-4 h-4" />}
            className="w-full"
          >
            पासवर्ड रीसेट लिंक भेजें
          </Button>

          <div className="text-center text-xs text-slate-600 pt-3 border-t border-slate-100">
            <Link to="/login" className="font-bold text-slate-700 hover:text-red-600 inline-flex items-center gap-1">
              <ArrowLeft className="w-3.5 h-3.5" /> लॉग इन पृष्ठ पर वापस जाएं
            </Link>
          </div>
        </form>
      )}
    </div>
  );
};
