import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { settingsApi } from '../../../api/settings.api';
import { Input } from '../../../components/ui/Input';
import { Button } from '../../../components/ui/Button';
import { PageLoader } from '../../../components/common/PageLoader';
import { ErrorState } from '../../../components/common/ErrorState';
import { toast } from '../../../stores/toastStore';
import { Cloud, CheckCircle2, XCircle, RefreshCw, Lock, Save } from 'lucide-react';

export const IntegrationsSettingsPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [cfAccountId, setCfAccountId] = useState('');
  const [cfApiToken, setCfApiToken] = useState('');
  const [fbApiKey, setFbApiKey] = useState('');

  const { data: statusResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['integrationsStatus'],
    queryFn: () => settingsApi.getIntegrationsStatus(),
    staleTime: 1000 * 30,
  });

  const testCfMutation = useMutation({
    mutationFn: () => settingsApi.testCloudflareConnection(),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['integrationsStatus'] });
      if (res.data?.images?.connected) {
        toast.success('क्लाउडफ़्लेयर कनेक्शन सफल रहा (Connected)!');
      } else {
        toast.error('क्लाउडफ़्लेयर कनेक्शन विफल रहा (Connection Failed)');
      }
    },
  });

  const testFbMutation = useMutation({
    mutationFn: () => settingsApi.testFirebaseConnection(),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['integrationsStatus'] });
      if (res.data?.connected) {
        toast.success('फ़ायरबेस कनेक्शन सफल रहा (Connected)!');
      } else {
        toast.error('फ़ायरबेस कनेक्शन विफल रहा');
      }
    },
  });

  const updateIntegrationMutation = useMutation({
    mutationFn: (payload: any) => settingsApi.updateIntegrationSettings(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['integrationsStatus'] });
      toast.success('इंटीग्रेशन क्रेडेंशियल्स सहेज लिए गए!');
      setCfApiToken('');
      setFbApiKey('');
    },
  });

  if (isLoading) return <PageLoader message="इंटीग्रेशन्स स्थिति लोड हो रही है..." />;
  if (isError) return <ErrorState title="इंटीग्रेशन्स लोड नहीं हो सके" onRetry={refetch} />;

  const status = statusResponse?.data;

  return (
    <div className="space-y-6 font-hindi">
      {/* Status Banner */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-3">
            <Cloud className="w-6 h-6 text-indigo-600" />
            <h2 className="text-lg font-black text-slate-900">क्लाउड सर्विस स्थिति (Cloud Services Status)</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Cloudflare Images */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-xs font-bold text-slate-500 block">Cloudflare Images</span>
            <div className="flex items-center gap-2">
              {status?.cloudflareImages?.connected ? (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" /> Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-600">
                  <XCircle className="w-4 h-4" /> Not Connected
                </span>
              )}
            </div>
          </div>

          {/* Cloudflare Stream */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-xs font-bold text-slate-500 block">Cloudflare Stream</span>
            <div className="flex items-center gap-2">
              {status?.cloudflareStream?.connected ? (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" /> Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-600">
                  <XCircle className="w-4 h-4" /> Not Connected
                </span>
              )}
            </div>
          </div>

          {/* Firebase FCM */}
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <span className="text-xs font-bold text-slate-500 block">Firebase Push (FCM)</span>
            <div className="flex items-center gap-2">
              {status?.firebase?.connected ? (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600">
                  <CheckCircle2 className="w-4 h-4" /> Connected
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-600">
                  <XCircle className="w-4 h-4" /> Not Connected
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Test Connection Action Buttons */}
        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => testCfMutation.mutate()}
            isLoading={testCfMutation.isPending}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            क्लाउडफ़्लेयर कनेक्शन जांचें (Test Cloudflare)
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => testFbMutation.mutate()}
            isLoading={testFbMutation.isPending}
            leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
          >
            फ़ायरबेस कनेक्शन जांचें (Test Firebase)
          </Button>
        </div>
      </div>

      {/* Cloudflare Secure Credentials Form */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-2xs space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
            <Lock className="w-4 h-4 text-indigo-600" />
            क्लाउडफ़्लेयर क्रेडेंशियल्स सहेजें (Cloudflare Secret Credentials)
          </h3>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateIntegrationMutation.mutate({
              key: 'cloudflare',
              publicConfig: { accountId: cfAccountId || undefined },
              credentials: cfApiToken ? { apiToken: cfApiToken } : undefined,
            });
          }}
          className="space-y-4"
        >
          <Input
            label="Cloudflare Account ID"
            value={cfAccountId}
            onChange={(e) => setCfAccountId(e.target.value)}
            placeholder="e.g. 8f9b8c0e..."
          />

          <Input
            label="Cloudflare API Token (Secret - Masked)"
            type="password"
            value={cfApiToken}
            onChange={(e) => setCfApiToken(e.target.value)}
            placeholder="••••••••••••••••••••••••"
          />

          <div className="flex justify-end pt-2">
            <Button variant="primary" size="sm" isLoading={updateIntegrationMutation.isPending} leftIcon={<Save className="w-4 h-4" />}>
              क्रेडेंशियल्स अपडेट करें
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
