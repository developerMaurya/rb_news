import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { schemesApi } from '../../api/schemes.api';
import { adminApi } from '../../api/admin.api';
import { SchemeItem } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { Landmark, Plus, Trash2, X } from 'lucide-react';
import { PermissionGuard } from '../../components/common/PermissionGuard';
import { SystemPermissions } from '../../types';

export const AdminSchemesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('');
  const [eligibility, setEligibility] = useState('');
  const [benefits, setBenefits] = useState('');
  const [documentsRequired, setDocumentsRequired] = useState('');
  const [applicationUrl, setApplicationUrl] = useState('');
  const [description, setDescription] = useState('');

  const { data: schemesResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['adminSchemesList'],
    queryFn: () => schemesApi.getSchemes({ limit: 20 }),
    staleTime: 1000 * 60 * 2,
  });

  const invalidateSchemes = () => {
    queryClient.invalidateQueries({ queryKey: ['adminSchemesList'] });
  };

  const createMutation = useMutation({
    mutationFn: (payload: any) => adminApi.createScheme(payload),
    onSuccess: () => {
      invalidateSchemes();
      toast.success('सरकारी योजना जोड़ दी गई!');
      setIsModalOpen(false);
      setTitle('');
      setDepartment('');
      setDescription('');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteScheme(id),
    onSuccess: () => {
      invalidateSchemes();
      toast.success('योजना हटा दी गई!');
    },
  });

  if (isLoading) return <PageLoader message="योजनाएं लोड हो रही हैं..." />;
  if (isError) return <ErrorState title="योजनाएं लोड नहीं हो सकीं" onRetry={refetch} />;

  const schemes = schemesResponse?.data || [];

  return (
    <div className="space-y-6 font-hindi">
      <SEOHead title="सरकारी योजनाएं प्रबंधन - Jan Samvad Admin" />

      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <Landmark className="w-7 h-7 text-amber-600" />
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">सरकारी योजनाएं (Sarkari Schemes Management)</h1>
            <p className="text-xs text-slate-500 font-medium">जन कल्याणकारी योजनाओं की जानकारी का प्रबंधन</p>
          </div>
        </div>

        <PermissionGuard permission={SystemPermissions.SCHEMES_MANAGE}>
          <Button variant="primary" size="md" onClick={() => setIsModalOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
            नई योजना जोड़ें
          </Button>
        </PermissionGuard>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        {schemes.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">कोई योजना उपलब्ध नहीं है।</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-900 font-black uppercase border-b border-slate-200">
                <tr>
                  <th className="p-4">योजना का नाम</th>
                  <th className="p-4">विभाग</th>
                  <th className="p-4 text-right">कार्रवाई</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {schemes.map((s: SchemeItem) => {
                  const id = s.id || s._id!;
                  return (
                    <tr key={id} className="hover:bg-slate-50">
                      <td className="p-4 font-bold text-slate-900 max-w-xs leading-snug">{s.title}</td>
                      <td className="p-4 text-slate-600 font-semibold">{s.department || s.ministry || '-'}</td>
                      <td className="p-4 text-right space-x-1 whitespace-nowrap">
                        <PermissionGuard permission={SystemPermissions.SCHEMES_MANAGE}>
                          <button onClick={() => deleteMutation.mutate(id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </PermissionGuard>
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
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900">नई सरकारी योजना</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate({
                  title,
                  department,
                  eligibility,
                  benefits,
                  documentsRequired,
                  applicationUrl,
                  description,
                  status: 'PUBLISHED',
                });
              }}
              className="space-y-4"
            >
              <Input label="योजना का नाम" value={title} onChange={(e) => setTitle(e.target.value)} required />
              <Input label="विभाग / मंत्रालय" value={department} onChange={(e) => setDepartment(e.target.value)} required />

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">पात्रता मापदंड</label>
                <textarea value={eligibility} onChange={(e) => setEligibility(e.target.value)} rows={2} className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:outline-none" />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">मुख्य लाभ</label>
                <textarea value={benefits} onChange={(e) => setBenefits(e.target.value)} rows={2} className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:outline-none" />
              </div>

              <Input label="आवश्यक दस्तावेज" value={documentsRequired} onChange={(e) => setDocumentsRequired(e.target.value)} />
              <Input label="आवेदन लिंक URL" value={applicationUrl} onChange={(e) => setApplicationUrl(e.target.value)} />

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">विवरण</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:outline-none" />
              </div>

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
