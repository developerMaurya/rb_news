import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { epaperApi } from '../../api/epaper.api';
import { adminApi } from '../../api/admin.api';
import { EPaper } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { formatHindiDate } from '../../utils/dateFormatter';
import { FileText, Plus, Trash2, X, Download, Sparkles } from 'lucide-react';
import { PermissionGuard } from '../../components/common/PermissionGuard';
import { SystemPermissions } from '../../types';
import { API_BASE_URL } from '../../api/config';

export const AdminEpaperPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editionDate, setEditionDate] = useState(new Date().toISOString().split('T')[0]);
  const [city, setCity] = useState('वाराणसी');
  const [pdfUrl, setPdfUrl] = useState('');

  const { data: epaperResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['adminEpaperList'],
    queryFn: () => epaperApi.getEpapers({ limit: 20 }),
    staleTime: 1000 * 60 * 2,
  });

  const invalidateEpaper = () => {
    queryClient.invalidateQueries({ queryKey: ['adminEpaperList'] });
  };

  const autoGenMutation = useMutation({
    mutationFn: () => epaperApi.autoGenerateEpaper({ city }),
    onSuccess: () => {
      invalidateEpaper();
      toast.success('🚀 आज का ई-पेपर सफलतापूर्वक ऑटो-जनरेट और पब्लिश हो गया!');
    },
    onError: (err: any) => {
      toast.error(err?.message || 'ऑटो-जनरेट में समस्या आई।');
    },
  });

  const createMutation = useMutation({
    mutationFn: (payload: any) => adminApi.createEpaper(payload),
    onSuccess: () => {
      invalidateEpaper();
      toast.success('ई-पेपर संस्करण अपलोड हो गया!');
      setIsModalOpen(false);
      setPdfUrl('');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteEpaper(id),
    onSuccess: () => {
      invalidateEpaper();
      toast.success('ई-पेपर हटा दिया गया!');
    },
  });

  if (isLoading) return <PageLoader message="ई-पेपर लोड हो रहा है..." />;
  if (isError) return <ErrorState title="ई-पेपर लोड नहीं हो सका" onRetry={refetch} />;

  const epapers = epaperResponse?.data || [];

  return (
    <div className="space-y-6 font-hindi">
      <SEOHead title="ई-पेपर प्रबंधन - Jan Samvad Admin" />

      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <FileText className="w-7 h-7 text-red-600" />
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">डिजिटल ई-पेपर (E-Paper Generator & Management)</h1>
            <p className="text-xs text-slate-500 font-medium">दैनिक डिजिटल समाचार पत्र ऑटोमेटिक जनरेशन एवं संस्करण प्रबंधन</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="primary"
            size="md"
            onClick={() => autoGenMutation.mutate()}
            isLoading={autoGenMutation.isPending}
            leftIcon={<Sparkles className="w-4 h-4 text-amber-300" />}
            className="bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800 text-white font-black shadow-md"
          >
            🚀 1-क्लिक में आज का ई-पेपर ऑटो-जनरेट करें
          </Button>

          <PermissionGuard permission={SystemPermissions.EPAPER_CREATE}>
            <Button variant="outline" size="md" onClick={() => setIsModalOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
              कस्टम PDF अपलोड
            </Button>
          </PermissionGuard>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {epapers.map((ep: EPaper) => {
          const id = ep.id || ep._id!;
          return (
            <div key={id} className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5 space-y-3 flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-red-600">{ep.city || 'लखनऊ'} संस्करण</span>
                <h3 className="text-lg font-black text-slate-900 mt-0.5">{formatHindiDate(ep.editionDate)}</h3>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                {ep.pdfUrl ? (
                  <a
                    href={ep.pdfUrl.startsWith('/api') ? `${API_BASE_URL.replace(/\/api\/v1$/, '')}${ep.pdfUrl}` : ep.pdfUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-xl border border-red-200 transition"
                  >
                    <Download className="w-3.5 h-3.5" /> PDF देखें / प्रिंट करें
                  </a>
                ) : <span className="text-xs text-slate-400">PDF उपलब्ध नहीं</span>}

                <PermissionGuard permission={SystemPermissions.EPAPER_DELETE}>
                  <button onClick={() => deleteMutation.mutate(id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </PermissionGuard>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900">नया ई-पेपर संस्करण</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate({ editionDate, city, pdfUrl });
              }}
              className="space-y-4"
            >
              <Input label="संस्करण तिथि" type="date" value={editionDate} onChange={(e) => setEditionDate(e.target.value)} required />
              <Input label="शहर / क्षेत्र" value={city} onChange={(e) => setCity(e.target.value)} required />
              <Input label="PDF दस्तावेज़ URL" value={pdfUrl} onChange={(e) => setPdfUrl(e.target.value)} placeholder="https://..." required />

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)}>रद्द करें</Button>
                <Button variant="primary" size="sm" isLoading={createMutation.isPending}>अपलोड करें</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
