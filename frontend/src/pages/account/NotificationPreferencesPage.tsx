import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { notificationApi } from '../../api/notification.api';
import { Button } from '../../components/ui/Button';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { Settings, Save, Zap, Briefcase, Landmark, MapPin, Newspaper } from 'lucide-react';

export const NotificationPreferencesPage: React.FC = () => {
  const queryClient = useQueryClient();

  const { data: prefsResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['userNotificationPreferences'],
    queryFn: () => notificationApi.getPreferences(),
    staleTime: 1000 * 60 * 10,
  });

  const [breakingNews, setBreakingNews] = useState(true);
  const [categoryAlerts, setCategoryAlerts] = useState(true);
  const [locationAlerts, setLocationAlerts] = useState(true);
  const [jobAlerts, setJobAlerts] = useState(true);
  const [schemeAlerts, setSchemeAlerts] = useState(true);

  // Sync state once data resolves
  React.useEffect(() => {
    if (prefsResponse?.data) {
      const p = prefsResponse.data;
      if (p.breakingNews !== undefined) setBreakingNews(p.breakingNews);
      if (p.categoryAlerts !== undefined) setCategoryAlerts(p.categoryAlerts);
      if (p.locationAlerts !== undefined) setLocationAlerts(p.locationAlerts);
      if (p.jobAlerts !== undefined) setJobAlerts(p.jobAlerts);
      if (p.schemeAlerts !== undefined) setSchemeAlerts(p.schemeAlerts);
    }
  }, [prefsResponse]);

  const updateMutation = useMutation({
    mutationFn: (payload: any) => notificationApi.updatePreferences(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['userNotificationPreferences'] });
      toast.success('नोटिफिकेशन प्राथमिकताएं अपडेट हो गईं!');
    },
    onError: () => {
      toast.error('सेटिंग्स सहेजने में त्रुटि');
    },
  });

  if (isLoading) return <PageLoader message="सेटिंग्स लोड हो रही हैं..." />;
  if (isError) return <ErrorState title="सेटिंग्स लोड नहीं हो सकीं" onRetry={refetch} />;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateMutation.mutate({
      breakingNews,
      categoryAlerts,
      locationAlerts,
      jobAlerts,
      schemeAlerts,
    });
  };

  const prefs = [
    {
      label: 'ब्रेकिंग न्यूज़ अलर्ट (Breaking News)',
      description: 'तत्काल देश एवं राज्य की बड़ी खबरों का अलर्ट प्राप्त करें',
      state: breakingNews,
      setState: setBreakingNews,
      icon: Zap,
    },
    {
      label: 'श्रेणी समाचार (Category Alerts)',
      description: 'आपकी पसंदीदा श्रेणियों के मुख्य समाचारों की सूचना',
      state: categoryAlerts,
      setState: setCategoryAlerts,
      icon: Newspaper,
    },
    {
      label: 'स्थान एवं राज्य समाचार (Location Alerts)',
      description: 'आपके जिले एवं राज्य से जुड़ी महत्वपूर्ण खबरों की सूचना',
      state: locationAlerts,
      setState: setLocationAlerts,
      icon: MapPin,
    },
    {
      label: 'सरकारी नौकरियां (Job Alerts)',
      description: 'नवीनतम सरकारी भर्ती एवं एडमिट कार्ड अलर्ट',
      state: jobAlerts,
      setState: setJobAlerts,
      icon: Briefcase,
    },
    {
      label: 'सरकारी योजनाएं (Scheme Alerts)',
      description: 'नई जन कल्याणकारी योजनाओं की जानकारी',
      state: schemeAlerts,
      setState: setSchemeAlerts,
      icon: Landmark,
    },
  ];

  return (
    <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-6 font-hindi">
      <SEOHead title="नोटिफिकेशन सेटिंग्स - जन संवाद" />

      <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
        <Settings className="w-6 h-6 text-red-600" />
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">नोटिफिकेशन प्राथमिकताएं (Preferences)</h1>
          <p className="text-xs text-slate-500 font-medium mt-0.5">चुनें कि आप किस प्रकार की सूचनाएं प्राप्त करना चाहते हैं</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
        {prefs.map((p, idx) => {
          const Icon = p.icon;
          return (
            <div key={idx} className="flex items-center justify-between p-4 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="flex items-start gap-3">
                <Icon className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-black text-slate-900">{p.label}</h3>
                  <p className="text-xs text-slate-500 font-medium">{p.description}</p>
                </div>
              </div>

              <input
                type="checkbox"
                checked={p.state}
                onChange={(e) => p.setState(e.target.checked)}
                className="w-5 h-5 text-red-600 rounded-md focus:ring-red-600 border-slate-300 transition cursor-pointer"
              />
            </div>
          );
        })}

        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={updateMutation.isPending}
          leftIcon={<Save className="w-4 h-4" />}
        >
          प्राथमिकताएं सहेजें (Save Preferences)
        </Button>
      </form>
    </div>
  );
};
