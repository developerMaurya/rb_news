import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsApi } from '../../../api/settings.api';
import { SystemSettings, MaintenanceSettings } from '../../../types';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { PageLoader } from '../../../components/common/PageLoader';
import { toast } from '../../../stores/toastStore';
import { Server, Save, AlertTriangle, BellRing, MessageSquare, Mail, Smartphone, Radio, CheckCircle2 } from 'lucide-react';

export const SystemSettingsPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [maintenanceEnabled, setMaintenanceEnabled] = useState(false);
  const [maintenanceMessage, setMaintenanceMessage] = useState('');

  const [defaultPaginationLimit, setDefaultPaginationLimit] = useState(20);
  const [maxPaginationLimit, setMaxPaginationLimit] = useState(100);
  const [cacheTtlSeconds, setCacheTtlSeconds] = useState(300);

  // Master Notification Channel Toggles State
  const [notifChannels, setNotifChannels] = useState({
    allowPushNotification: true,
    allowEmailNotification: true,
    allowWhatsAppNotification: false,
    allowSmsNotification: false,
    whatsAppApiKey: '',
    emailSenderAddress: 'notifications@jansamvad.com',
  });

  const { data: systemResponse, isLoading: isSysLoading } = useQuery({
    queryKey: ['systemSettings'],
    queryFn: () => settingsApi.getSystemSettings(),
    staleTime: 1000 * 60 * 5,
  });

  const { data: maintResponse, isLoading: isMaintLoading } = useQuery({
    queryKey: ['maintenanceSettings'],
    queryFn: () => settingsApi.getMaintenanceSettings(),
    staleTime: 1000 * 60 * 5,
  });

  const { data: notifChannelsResponse, isLoading: isNotifLoading } = useQuery({
    queryKey: ['masterNotificationSettings'],
    queryFn: () => settingsApi.getNotificationSettings(),
    staleTime: 1000 * 60 * 5,
  });

  useEffect(() => {
    if (systemResponse?.data) {
      const s = systemResponse.data;
      setDefaultPaginationLimit(s.defaultPaginationLimit || 20);
      setMaxPaginationLimit(s.maxPaginationLimit || 100);
      setCacheTtlSeconds(s.cacheTtlSeconds || 300);
    }
  }, [systemResponse]);

  useEffect(() => {
    if (maintResponse?.data) {
      const m = maintResponse.data;
      setMaintenanceEnabled(Boolean(m.enabled));
      setMaintenanceMessage(m.message || '');
    }
  }, [maintResponse]);

  useEffect(() => {
    if (notifChannelsResponse?.data) {
      const nc = notifChannelsResponse.data;
      setNotifChannels({
        allowPushNotification: nc.allowPushNotification !== undefined ? Boolean(nc.allowPushNotification) : true,
        allowEmailNotification: nc.allowEmailNotification !== undefined ? Boolean(nc.allowEmailNotification) : true,
        allowWhatsAppNotification: Boolean(nc.allowWhatsAppNotification),
        allowSmsNotification: Boolean(nc.allowSmsNotification),
        whatsAppApiKey: nc.whatsAppApiKey || '',
        emailSenderAddress: nc.emailSenderAddress || 'notifications@jansamvad.com',
      });
    }
  }, [notifChannelsResponse]);

  const updateSysMutation = useMutation({
    mutationFn: (payload: SystemSettings) => settingsApi.updateSystemSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['systemSettings'] });
      toast.success('सिस्टम सेटिंग्स सहेज ली गईं!');
    },
  });

  const updateMaintMutation = useMutation({
    mutationFn: (payload: MaintenanceSettings) => settingsApi.updateMaintenanceSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['maintenanceSettings'] });
      toast.success('मेंटेनेंस मोड स्थिति अपडेट हो गई!');
    },
  });

  const updateNotifChannelsMutation = useMutation({
    mutationFn: (payload: any) => settingsApi.updateNotificationSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['masterNotificationSettings'] });
      toast.success('📢 नोटिफिकेशन चैनल सेटिंग्स (WhatsApp, Email, Push, SMS) अपडेट हो गईं!');
    },
  });

  if (isSysLoading || isMaintLoading || isNotifLoading) return <PageLoader message="सिस्टम व नोटिफिकेशन सेटिंग्स लोड हो रही हैं..." />;

  const handleToggleMaintenance = (e: React.ChangeEvent<HTMLInputElement>) => {
    const checked = e.target.checked;
    if (checked) {
      if (window.confirm('सावधान: मेंटेनेंस मोड ऑन करने से पूरी सार्वजनिक वेबसाइट पर मेंटेनेंस संदेश दिखेगा। क्या आप आगे बढ़ना चाहते हैं?')) {
        setMaintenanceEnabled(true);
      }
    } else {
      setMaintenanceEnabled(false);
    }
  };

  return (
    <div className="space-y-6 font-hindi">
      {/* 1. MASTER NOTIFICATION CHANNELS (WhatsApp, Email, Push, SMS) */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs space-y-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3 justify-between flex-wrap">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-rose-600 to-red-600 flex items-center justify-center text-white shadow-sm">
              <BellRing className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900">मास्टर नोटिफिकेशन चैनल्स (Global Notification Channels)</h2>
              <p className="text-xs text-slate-500 font-medium">WhatsApp, ईमेल, पुश नोटिफिकेशन व SMS अलर्ट्स कंट्रोल सेटिंग्स</p>
            </div>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateNotifChannelsMutation.mutate(notifChannels);
          }}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Push Notification Toggle */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0 font-bold">
                  <Smartphone className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-900">वेब/ऐप पुश नोटिफिकेशन्स (Push Notifications)</h4>
                  <p className="text-[11px] text-slate-500 font-medium">Firebase FCM के ज़रिए ब्राउज़र व ऐप पर लाइव अलर्ट भेजें</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={notifChannels.allowPushNotification}
                  onChange={(e) => setNotifChannels({ ...notifChannels, allowPushNotification: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
              </label>
            </div>

            {/* Email Notification Toggle */}
            <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/60 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0 font-bold">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-900">ईमेल नोटिफिकेशन्स (Email Notifications)</h4>
                  <p className="text-[11px] text-slate-500 font-medium">सब्सक्राइबर्स व यूज़र्स को ईमेल पर डाइजेस्ट व समाचार अलर्ट भेजें</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={notifChannels.allowEmailNotification}
                  onChange={(e) => setNotifChannels({ ...notifChannels, allowEmailNotification: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>

            {/* WhatsApp Notification Toggle */}
            <div className="p-4 rounded-2xl border border-emerald-200 bg-emerald-50/40 flex items-start justify-between gap-4 relative overflow-hidden">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 font-bold">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-black text-slate-900">WhatsApp नोटिफिकेशन्स</h4>
                    <span className="bg-emerald-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Coming Soon
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">पाठकों को डायरेक्ट WhatsApp मैसेज पर खबरें भेजें</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={notifChannels.allowWhatsAppNotification}
                  onChange={(e) => setNotifChannels({ ...notifChannels, allowWhatsAppNotification: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-600"></div>
              </label>
            </div>

            {/* SMS / Direct Message Notification Toggle */}
            <div className="p-4 rounded-2xl border border-purple-200 bg-purple-50/40 flex items-start justify-between gap-4 relative overflow-hidden">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 font-bold">
                  <Radio className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="text-xs font-black text-slate-900">SMS / मैसेज नोटिफिकेशन्स</h4>
                    <span className="bg-purple-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                      Coming Soon
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium">मोबाईल नंबर पर डायरेक्ट SMS व टेक्स्ट अलर्ट भेजें</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer shrink-0">
                <input
                  type="checkbox"
                  checked={notifChannels.allowSmsNotification}
                  onChange={(e) => setNotifChannels({ ...notifChannels, allowSmsNotification: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-600"></div>
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              variant="primary"
              size="sm"
              isLoading={updateNotifChannelsMutation.isPending}
              leftIcon={<Save className="w-4 h-4" />}
            >
              मास्टर नोटिफिकेशन सेटिंग्स सहेजें
            </Button>
          </div>
        </form>
      </div>

      {/* 2. Maintenance Mode Warning Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <AlertTriangle className="w-6 h-6 text-amber-600" />
          <div>
            <h2 className="text-lg font-black text-slate-900">मेंटेनेंस मोड (Maintenance Mode)</h2>
            <p className="text-xs text-slate-500 font-medium">प्लेटफ़ॉर्म अपग्रेड के दौरान सार्वजनिक एक्सेस रोकना</p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs font-semibold space-y-1">
          <p>⚠️ इससे public website प्रभावित होगी। केवल अति-आवश्यक अपडेट के दौरान चालू करें।</p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateMaintMutation.mutate({ enabled: maintenanceEnabled, message: maintenanceMessage });
          }}
          className="space-y-4"
        >
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={maintenanceEnabled}
              onChange={handleToggleMaintenance}
              className="w-5 h-5 text-red-600 rounded-md focus:ring-red-600"
            />
            <span className="text-xs font-black text-slate-900">
              मेंटेनेंस मोड चालू (Enable Maintenance Mode)
            </span>
          </label>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">मेंटेनेंस संदेश (Public Message)</label>
            <textarea
              value={maintenanceMessage}
              onChange={(e) => setMaintenanceMessage(e.target.value)}
              rows={3}
              className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
              placeholder="पोर्टल पर रखरखाव कार्य प्रगति पर है..."
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button variant="primary" size="sm" isLoading={updateMaintMutation.isPending} leftIcon={<Save className="w-4 h-4" />}>
              मेंटेनेंस सेटिंग्स सहेजें
            </Button>
          </div>
        </form>
      </div>

      {/* 3. System Cache & Pagination Limits */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
          <Server className="w-6 h-6 text-slate-700" />
          <h3 className="text-base font-black text-slate-900">सिस्टम परफ़ॉर्मेंस & कैश (Cache & Pagination)</h3>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateSysMutation.mutate({
              defaultPaginationLimit,
              maxPaginationLimit,
              cacheTtlSeconds,
            });
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="डिफ़ॉल्ट पेजिनेशन (Default Limit)"
              type="number"
              value={defaultPaginationLimit}
              onChange={(e) => setDefaultPaginationLimit(parseInt(e.target.value, 10))}
            />

            <Input
              label="अधिकतम पेजिनेशन (Max Limit)"
              type="number"
              value={maxPaginationLimit}
              onChange={(e) => setMaxPaginationLimit(parseInt(e.target.value, 10))}
            />

            <Input
              label="कैश समय - सेकेंड (Cache TTL)"
              type="number"
              value={cacheTtlSeconds}
              onChange={(e) => setCacheTtlSeconds(parseInt(e.target.value, 10))}
            />
          </div>

          <div className="flex justify-end pt-2">
            <Button variant="primary" size="sm" isLoading={updateSysMutation.isPending} leftIcon={<Save className="w-4 h-4" />}>
              सिस्टम सेटिंग्स सहेजें
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
