import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsApi } from '../../../api/settings.api';
import { GeneralSettings } from '../../../types';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { PageLoader } from '../../../components/common/PageLoader';
import { ErrorState } from '../../../components/common/ErrorState';
import { toast } from '../../../stores/toastStore';
import { Sliders, Save } from 'lucide-react';

export const GeneralSettingsPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [platformName, setPlatformName] = useState('');
  const [platformShortName, setPlatformShortName] = useState('');
  const [defaultLanguage, setDefaultLanguage] = useState('hi');
  const [timezone, setTimezone] = useState('Asia/Kolkata');
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [supportUrl, setSupportUrl] = useState('');
  const [platformDescription, setPlatformDescription] = useState('');

  const { data: generalResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['generalSettings'],
    queryFn: () => settingsApi.getGeneralSettings(),
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (generalResponse?.data) {
      const g = generalResponse.data;
      setPlatformName(g.platformName || '');
      setPlatformShortName(g.platformShortName || '');
      setDefaultLanguage(g.defaultLanguage || 'hi');
      setTimezone(g.timezone || 'Asia/Kolkata');
      setContactEmail(g.contactEmail || '');
      setContactPhone(g.contactPhone || '');
      setSupportUrl(g.supportUrl || '');
      setPlatformDescription(g.platformDescription || '');
    }
  }, [generalResponse]);

  const updateMutation = useMutation({
    mutationFn: (payload: GeneralSettings) => settingsApi.updateGeneralSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['generalSettings'] });
      queryClient.invalidateQueries({ queryKey: ['publicConfig'] });
      toast.success('सामान्य सेटिंग्स सहेज ली गईं!');
    },
  });

  if (isLoading) return <PageLoader message="सामान्य सेटिंग्स लोड हो रही हैं..." />;
  if (isError) return <ErrorState title="सेटिंग्स लोड नहीं हो सकीं" onRetry={refetch} />;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({
      platformName,
      platformShortName,
      defaultLanguage,
      timezone,
      contactEmail,
      contactPhone,
      supportUrl,
      platformDescription,
    });
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs space-y-6 font-hindi">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <Sliders className="w-6 h-6 text-red-600" />
        <div>
          <h2 className="text-lg font-black text-slate-900">सामान्य प्लेटफ़ॉर्म जानकारी (General Platform Settings)</h2>
          <p className="text-xs text-slate-500 font-medium">पोर्टल का नाम, संपर्क ईमेल, हेल्पलाइन और विवरण</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="पोर्टल का नाम (Platform Name)"
            value={platformName}
            onChange={(e) => setPlatformName(e.target.value)}
            placeholder="Jan Samvad"
            required
          />

          <Input
            label="संक्षिप्त नाम (Short Name)"
            value={platformShortName}
            onChange={(e) => setPlatformShortName(e.target.value)}
            placeholder="JanSamvad"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">प्राथमिक भाषा (Default Language)</label>
            <select
              value={defaultLanguage}
              onChange={(e) => setDefaultLanguage(e.target.value)}
              className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold focus:ring-2 focus:ring-red-600 focus:outline-none"
            >
              <option value="hi">हिंदी (Hindi)</option>
              <option value="en">English</option>
            </select>
          </div>

          <Input
            label="समय क्षेत्र (Timezone)"
            value={timezone}
            onChange={(e) => setTimezone(e.target.value)}
            placeholder="Asia/Kolkata"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="संपर्क ईमेल (Contact Email)"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="support@jansamvad.com"
          />

          <Input
            label="हेल्पलाइन फोन नंबर (Contact Phone)"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="+91 1800-123-4567"
          />
        </div>

        <Input
          label="सपोर्ट पेज URL (Support URL)"
          type="url"
          value={supportUrl}
          onChange={(e) => setSupportUrl(e.target.value)}
          placeholder="https://jansamvad.com/support"
        />

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">प्लेटफ़ॉर्म विवरण (Platform Description)</label>
          <textarea
            value={platformDescription}
            onChange={(e) => setPlatformDescription(e.target.value)}
            rows={3}
            className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
            placeholder="हिंदी समाचार एवं डिजिटल मीडिया प्लेटफ़ॉर्म..."
          />
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <Button variant="primary" size="md" isLoading={updateMutation.isPending} leftIcon={<Save className="w-4 h-4" />}>
            सेटिंग्स सहेजें (Save Changes)
          </Button>
        </div>
      </form>
    </div>
  );
};
