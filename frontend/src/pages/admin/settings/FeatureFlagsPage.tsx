import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsApi } from '../../../api/settings.api';
import { Button } from '../../../components/ui/Button';
import { PageLoader } from '../../../components/common/PageLoader';
import { ErrorState } from '../../../components/common/ErrorState';
import { toast } from '../../../stores/toastStore';
import { ToggleLeft, Save } from 'lucide-react';

export const FeatureFlagsPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [flags, setFlags] = useState<Record<string, boolean>>({
    videos: true,
    galleries: true,
    epaper: true,
    jobs: true,
    schemes: true,
    liveBlog: true,
    weather: true,
    horoscope: true,
  });

  const { data: featuresResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['featureFlags'],
    queryFn: () => settingsApi.getFeatureFlags(),
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (featuresResponse?.data?.flags) {
      setFlags(featuresResponse.data.flags);
    }
  }, [featuresResponse]);

  const updateMutation = useMutation({
    mutationFn: (payload: Record<string, boolean>) => settingsApi.updateFeatureFlags(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['featureFlags'] });
      queryClient.invalidateQueries({ queryKey: ['publicConfig'] });
      toast.success('फीचर फ्लैग्स सहेज लिए गए!');
    },
  });

  if (isLoading) return <PageLoader message="फीचर फ्लैग्स लोड हो रहे हैं..." />;
  if (isError) return <ErrorState title="फीचर लोड नहीं हो सके" onRetry={refetch} />;

  const toggleFlag = (key: string) => {
    setFlags((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const featureLabels: Record<string, string> = {
    videos: 'वीडियो समाचार (Video News)',
    galleries: 'फोटो गैलरी (Photo Galleries)',
    epaper: 'डिजिटल ई-पेपर (E-Paper)',
    jobs: 'सरकारी नौकरियां (Sarkari Jobs)',
    schemes: 'सरकारी योजनाएं (Sarkari Schemes)',
    liveBlog: 'लाइव ब्लॉग कवरेज (Live Blog)',
    weather: 'मौसम पूर्वानुमान (Weather)',
    horoscope: 'दैनिक राशिफल (Horoscope)',
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs space-y-6 font-hindi">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <ToggleLeft className="w-6 h-6 text-red-600" />
        <div>
          <h2 className="text-lg font-black text-slate-900">मॉड्यूल & फीचर फ्लैग्स (Feature Toggles)</h2>
          <p className="text-xs text-slate-500 font-medium">प्लेटफ़ॉर्म की विशिष्ट सुविधाओं को चालू या बंद करें</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {Object.entries(flags).map(([key, enabled]) => (
          <div
            key={key}
            className="flex items-center justify-between p-4 rounded-2xl border border-slate-200 bg-slate-50"
          >
            <div>
              <h4 className="text-xs font-bold text-slate-900">{featureLabels[key] || key}</h4>
              <span className="text-[10px] text-slate-400 font-mono">{key}</span>
            </div>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold">
              <input
                type="checkbox"
                checked={Boolean(enabled)}
                onChange={() => toggleFlag(key)}
                className="w-5 h-5 text-red-600 rounded-md focus:ring-red-600"
              />
              <span className={enabled ? 'text-emerald-700' : 'text-slate-500'}>
                {enabled ? 'सक्रिय (ON)' : 'बंद (OFF)'}
              </span>
            </label>
          </div>
        ))}
      </div>

      <div className="pt-4 border-t border-slate-100 flex justify-end">
        <Button
          variant="primary"
          size="md"
          onClick={() => updateMutation.mutate(flags)}
          isLoading={updateMutation.isPending}
          leftIcon={<Save className="w-4 h-4" />}
        >
          फीचर फ्लैग्स सहेजें (Save Features)
        </Button>
      </div>
    </div>
  );
};
