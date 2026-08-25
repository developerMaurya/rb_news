import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsApi } from '../../../api/settings.api';
import { SeoPlatformSettings } from '../../../types';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { PageLoader } from '../../../components/common/PageLoader';
import { ErrorState } from '../../../components/common/ErrorState';
import { toast } from '../../../stores/toastStore';
import { Search, Save } from 'lucide-react';

export const SEOSettingsPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [defaultTitle, setDefaultTitle] = useState('');
  const [defaultDescription, setDefaultDescription] = useState('');
  const [defaultKeywords, setDefaultKeywords] = useState('');
  const [googleVerification, setGoogleVerification] = useState('');
  const [bingVerification, setBingVerification] = useState('');
  const [facebookUrl, setFacebookUrl] = useState('');
  const [twitterUrl, setTwitterUrl] = useState('');
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const [instagramUrl, setInstagramUrl] = useState('');

  const { data: seoResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['seoSettings'],
    queryFn: () => settingsApi.getSeoSettings(),
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (seoResponse?.data) {
      const s = seoResponse.data;
      setDefaultTitle(s.defaultTitle || '');
      setDefaultDescription(s.defaultDescription || '');
      setDefaultKeywords(Array.isArray(s.defaultKeywords) ? s.defaultKeywords.join(', ') : '');
      setGoogleVerification(s.googleVerification || '');
      setBingVerification(s.bingVerification || '');
      setFacebookUrl(s.socialProfileUrls?.facebook || '');
      setTwitterUrl(s.socialProfileUrls?.twitter || '');
      setYoutubeUrl(s.socialProfileUrls?.youtube || '');
      setInstagramUrl(s.socialProfileUrls?.instagram || '');
    }
  }, [seoResponse]);

  const updateMutation = useMutation({
    mutationFn: (payload: SeoPlatformSettings) => settingsApi.updateSeoSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['seoSettings'] });
      toast.success('SEO सेटिंग्स सहेज ली गईं!');
    },
  });

  if (isLoading) return <PageLoader message="SEO सेटिंग्स लोड हो रही हैं..." />;
  if (isError) return <ErrorState title="सेटिंग्स लोड नहीं हो सकीं" onRetry={refetch} />;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({
      defaultTitle,
      defaultDescription,
      defaultKeywords: defaultKeywords.split(',').map((k) => k.trim()).filter(Boolean),
      googleVerification,
      bingVerification,
      socialProfileUrls: {
        facebook: facebookUrl,
        twitter: twitterUrl,
        youtube: youtubeUrl,
        instagram: instagramUrl,
      },
    });
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs space-y-6 font-hindi">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <Search className="w-6 h-6 text-red-600" />
        <div>
          <h2 className="text-lg font-black text-slate-900">SEO & सोशल मीडिया प्रोफाइल (SEO & Meta Settings)</h2>
          <p className="text-xs text-slate-500 font-medium">गूगल सर्च इंडेक्सिंग, डिफ़ॉल्ट मेटा शीर्षक और सोशल हैंडल्स</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="डिफ़ॉल्ट SEO शीर्षक (Default Meta Title)"
          value={defaultTitle}
          onChange={(e) => setDefaultTitle(e.target.value)}
          placeholder="Jan Samvad - Latest Hindi News"
          required
        />

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">डिफ़ॉल्ट विवरण (Default Meta Description)</label>
          <textarea
            value={defaultDescription}
            onChange={(e) => setDefaultDescription(e.target.value)}
            rows={3}
            className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
            placeholder="उत्तर प्रदेश की ताज़ा खबरें..."
          />
        </div>

        <Input
          label="डिफ़ॉल्ट कीवर्ड्स (Keywords - Comma Separated)"
          value={defaultKeywords}
          onChange={(e) => setDefaultKeywords(e.target.value)}
          placeholder="Hindi News, Jan Samvad, Breaking News"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <Input
            label="Google Search Console verification code"
            value={googleVerification}
            onChange={(e) => setGoogleVerification(e.target.value)}
            placeholder="google-site-verification=..."
          />

          <Input
            label="Bing Webmaster verification code"
            value={bingVerification}
            onChange={(e) => setBingVerification(e.target.value)}
            placeholder="msvalidate.01=..."
          />
        </div>

        <div className="space-y-3 pt-3 border-t border-slate-100">
          <h3 className="text-xs font-black uppercase text-slate-500">सोशल मीडिया प्रोफाइल्स (Social Links)</h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Facebook URL" value={facebookUrl} onChange={(e) => setFacebookUrl(e.target.value)} placeholder="https://facebook.com/..." />
            <Input label="Twitter / X URL" value={twitterUrl} onChange={(e) => setTwitterUrl(e.target.value)} placeholder="https://twitter.com/..." />
            <Input label="YouTube Channel URL" value={youtubeUrl} onChange={(e) => setYoutubeUrl(e.target.value)} placeholder="https://youtube.com/..." />
            <Input label="Instagram Profile URL" value={instagramUrl} onChange={(e) => setInstagramUrl(e.target.value)} placeholder="https://instagram.com/..." />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <Button variant="primary" size="md" isLoading={updateMutation.isPending} leftIcon={<Save className="w-4 h-4" />}>
            SEO सेटिंग्स सहेजें (Save SEO Settings)
          </Button>
        </div>
      </form>
    </div>
  );
};
