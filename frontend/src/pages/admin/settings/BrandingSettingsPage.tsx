import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsApi } from '../../../api/settings.api';
import { BrandingSettings } from '../../../types';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { PageLoader } from '../../../components/common/PageLoader';
import { ErrorState } from '../../../components/common/ErrorState';
import { toast } from '../../../stores/toastStore';
import { Palette, Save } from 'lucide-react';

export const BrandingSettingsPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [platformName, setPlatformName] = useState('');
  const [brandDescription, setBrandDescription] = useState('');
  const [logoMediaId, setLogoMediaId] = useState('');
  const [faviconMediaId, setFaviconMediaId] = useState('');
  const [defaultOgImageMediaId, setDefaultOgImageMediaId] = useState('');

  const { data: brandingResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['brandingSettings'],
    queryFn: () => settingsApi.getBrandingSettings(),
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (brandingResponse?.data) {
      const b = brandingResponse.data;
      setPlatformName(b.platformName || '');
      setBrandDescription(b.brandDescription || '');
      setLogoMediaId(b.logoMediaId || '');
      setFaviconMediaId(b.faviconMediaId || '');
      setDefaultOgImageMediaId(b.defaultOgImageMediaId || '');
    }
  }, [brandingResponse]);

  const updateMutation = useMutation({
    mutationFn: (payload: BrandingSettings) => settingsApi.updateBrandingSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brandingSettings'] });
      toast.success('ब्रांडिंग सेटिंग्स सहेज ली गईं!');
    },
  });

  if (isLoading) return <PageLoader message="ब्रांडिंग सेटिंग्स लोड हो रही हैं..." />;
  if (isError) return <ErrorState title="सेटिंग्स लोड नहीं हो सकीं" onRetry={refetch} />;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({
      platformName,
      brandDescription,
      logoMediaId: logoMediaId || null,
      faviconMediaId: faviconMediaId || null,
      defaultOgImageMediaId: defaultOgImageMediaId || null,
    });
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs space-y-6 font-hindi">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <Palette className="w-6 h-6 text-red-600" />
        <div>
          <h2 className="text-lg font-black text-slate-900">ब्रांडिंग & लोगो (Branding Settings)</h2>
          <p className="text-xs text-slate-500 font-medium">ब्रांड नेम, लोगो और सोशल शेयर डिफ़ॉल्ट मीडिया</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="ब्रांड नेम (Brand Name)"
          value={platformName}
          onChange={(e) => setPlatformName(e.target.value)}
          placeholder="Jan Samvad"
        />

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">ब्रांड विवरण (Brand Tagline)</label>
          <textarea
            value={brandDescription}
            onChange={(e) => setBrandDescription(e.target.value)}
            rows={2}
            className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
            placeholder="हिंदी निष्पक्ष डिजिटल मीडिया नेटवर्क..."
          />
        </div>

        <div className="space-y-3 pt-2">
          <Input
            label="मुख्य लोगो मीडिया ID (Logo Media ID)"
            value={logoMediaId}
            onChange={(e) => setLogoMediaId(e.target.value)}
            placeholder="64f9b8c0e4b0..."
          />

          <Input
            label="फेविकॉन मीडिया ID (Favicon Media ID)"
            value={faviconMediaId}
            onChange={(e) => setFaviconMediaId(e.target.value)}
            placeholder="64f9b8c0e4b1..."
          />

          <Input
            label="डिफ़ॉल्ट OG सोशल मीडिया इमेज ID (Social Share Image ID)"
            value={defaultOgImageMediaId}
            onChange={(e) => setDefaultOgImageMediaId(e.target.value)}
            placeholder="64f9b8c0e4b2..."
          />
        </div>

        <div className="pt-4 border-t border-slate-100 flex justify-end">
          <Button variant="primary" size="md" isLoading={updateMutation.isPending} leftIcon={<Save className="w-4 h-4" />}>
            ब्रांडिंग सहेजें (Save Branding)
          </Button>
        </div>
      </form>
    </div>
  );
};
