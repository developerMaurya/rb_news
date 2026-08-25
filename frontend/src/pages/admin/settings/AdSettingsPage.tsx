import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adsApi } from '../../../api/ads.api';
import { AdItem } from '../../../types';
import { Button } from '../../../components/ui/Button';
import { Input } from '../../../components/ui/Input';
import { PageLoader } from '../../../components/common/PageLoader';
import { ErrorState } from '../../../components/common/ErrorState';
import { toast } from '../../../stores/toastStore';
import { formatHindiDate } from '../../../utils/dateFormatter';
import { Megaphone, Plus, Trash2, CheckCircle2, XCircle, X } from 'lucide-react';

export const AdSettingsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [placementCode, setPlacementCode] = useState('HEADER_TOP');
  const [type, setType] = useState<'IMAGE' | 'HTML' | 'SCRIPT'>('IMAGE');
  const [imageUrl, setImageUrl] = useState('');
  const [targetUrl, setTargetUrl] = useState('');
  const [htmlContent, setHtmlContent] = useState('');

  const { data: adsResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['adminAdsList'],
    queryFn: () => adsApi.getAds(),
    staleTime: 1000 * 60 * 2,
  });

  const invalidateAds = () => {
    queryClient.invalidateQueries({ queryKey: ['adminAdsList'] });
    queryClient.invalidateQueries({ queryKey: ['adsList'] });
  };

  const createMutation = useMutation({
    mutationFn: (payload: any) => adsApi.createAd(payload),
    onSuccess: () => {
      invalidateAds();
      toast.success('विज्ञापन स्लॉट बन गया!');
      setIsModalOpen(false);
      setTitle('');
      setImageUrl('');
      setTargetUrl('');
    },
  });

  const toggleStatusMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      adsApi.updateAdStatus(id, isActive),
    onSuccess: () => {
      invalidateAds();
      toast.success('विज्ञापन स्थिति बदल दी गई!');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adsApi.deleteAd(id),
    onSuccess: () => {
      invalidateAds();
      toast.success('विज्ञापन हटा दिया गया!');
    },
  });

  if (isLoading) return <PageLoader message="विज्ञापन सेटिंग्स लोड हो रही हैं..." />;
  if (isError) return <ErrorState title="विज्ञापन स्लॉट लोड नहीं हो सके" onRetry={refetch} />;

  const adsList = adsResponse?.data || [];

  return (
    <div className="space-y-6 font-hindi">
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-2xs flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Megaphone className="w-6 h-6 text-red-600" />
          <div>
            <h2 className="text-lg font-black text-slate-900">विज्ञापन प्रबंधन (Advertisement Management)</h2>
            <p className="text-xs text-slate-500 font-medium">हेडर, साइडबार, खबर के बीच और मोबाइल बैनर विज्ञापनों का नियंत्रण</p>
          </div>
        </div>

        <Button variant="primary" size="sm" onClick={() => setIsModalOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
          नया विज्ञापन स्लॉट
        </Button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xs overflow-hidden">
        {adsList.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">कोई सक्रिय विज्ञापन स्लॉट नहीं है।</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-900 font-black uppercase border-b border-slate-200">
                <tr>
                  <th className="p-4">विज्ञापन नाम</th>
                  <th className="p-4">स्लॉट कोड</th>
                  <th className="p-4">प्रकार (Type)</th>
                  <th className="p-4">स्थिति</th>
                  <th className="p-4 text-right">कार्रवाई</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {adsList.map((ad: AdItem) => {
                  const id = ad.id || ad._id!;
                  return (
                    <tr key={id} className="hover:bg-slate-50">
                      <td className="p-4 font-bold text-slate-900">{ad.title}</td>
                      <td className="p-4 font-mono font-bold text-slate-600">{ad.placementCode}</td>
                      <td className="p-4 uppercase">{ad.type || 'IMAGE'}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                          ad.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {ad.isActive ? 'सक्रिय' : 'निष्क्रिय'}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-1 whitespace-nowrap">
                        <button
                          onClick={() => toggleStatusMutation.mutate({ id, isActive: !ad.isActive })}
                          className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
                        >
                          {ad.isActive ? <XCircle className="w-4 h-4 text-amber-600" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                        </button>
                        <button onClick={() => deleteMutation.mutate(id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900">नया विज्ञापन स्लॉट जोड़ें</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate({
                  title,
                  placementCode,
                  type,
                  imageUrl: imageUrl || undefined,
                  targetUrl: targetUrl || undefined,
                  htmlContent: htmlContent || undefined,
                  isActive: true,
                });
              }}
              className="space-y-4"
            >
              <Input label="विज्ञापन का नाम" value={title} onChange={(e) => setTitle(e.target.value)} required />

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">विज्ञापन स्लॉट (Placement Slot)</label>
                <select
                  value={placementCode}
                  onChange={(e) => setPlacementCode(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold focus:outline-none"
                >
                  <option value="HEADER_TOP">HEADER TOP (शीर्ष बैनर)</option>
                  <option value="HOMEPAGE_SIDEBAR">SIDEBAR (दाहिनी ओर)</option>
                  <option value="IN_ARTICLE">IN ARTICLE (खबर के बीच)</option>
                  <option value="FOOTER_BOTTOM">FOOTER BOTTOM (निचला बैनर)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">विज्ञापन प्रकार</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value as any)}
                  className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold focus:outline-none"
                >
                  <option value="IMAGE">बैनर इमेज (Image & Link)</option>
                  <option value="HTML">HTML / AdSense Code</option>
                </select>
              </div>

              {type === 'IMAGE' ? (
                <>
                  <Input label="इमेज URL" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://..." required />
                  <Input label="टारगेट लिंक URL" value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} placeholder="https://..." />
                </>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">HTML / Google AdSense कोड</label>
                  <textarea
                    value={htmlContent}
                    onChange={(e) => setHtmlContent(e.target.value)}
                    rows={4}
                    className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs font-mono focus:outline-none"
                    required
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button variant="outline" size="sm" type="button" onClick={() => setIsModalOpen(false)}>रद्द करें</Button>
                <Button variant="primary" size="sm" isLoading={createMutation.isPending}>सहेजें</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
