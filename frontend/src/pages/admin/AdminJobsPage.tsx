import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { jobsApi } from '../../api/jobs.api';
import { adminApi } from '../../api/admin.api';
import { JobItem } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { formatHindiDate } from '../../utils/dateFormatter';
import { Briefcase, Plus, Trash2, X, ExternalLink } from 'lucide-react';
import { PermissionGuard } from '../../components/common/PermissionGuard';
import { SystemPermissions } from '../../types';

export const AdminJobsPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [organization, setOrganization] = useState('');
  const [qualification, setQualification] = useState('');
  const [salary, setSalary] = useState('');
  const [vacancyCount, setVacancyCount] = useState<number | undefined>(undefined);
  const [lastDate, setLastDate] = useState('');
  const [applicationUrl, setApplicationUrl] = useState('');
  const [description, setDescription] = useState('');

  const { data: jobsResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['adminJobsList'],
    queryFn: () => jobsApi.getJobs({ limit: 20 }),
    staleTime: 1000 * 60 * 2,
  });

  const invalidateJobs = () => {
    queryClient.invalidateQueries({ queryKey: ['adminJobsList'] });
  };

  const createMutation = useMutation({
    mutationFn: (payload: any) => adminApi.createJob(payload),
    onSuccess: () => {
      invalidateJobs();
      toast.success('सरकारी भर्ती अलर्ट बना दिया गया!');
      setIsModalOpen(false);
      setTitle('');
      setOrganization('');
      setDescription('');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteJob(id),
    onSuccess: () => {
      invalidateJobs();
      toast.success('भर्ती अलर्ट हटा दिया गया!');
    },
  });

  if (isLoading) return <PageLoader message="भर्ती अलर्ट लोड हो रहे हैं..." />;
  if (isError) return <ErrorState title="नौकरी अलर्ट लोड नहीं हो सके" onRetry={refetch} />;

  const jobs = jobsResponse?.data || [];

  return (
    <div className="space-y-6 font-hindi">
      <SEOHead title="सरकारी नौकरी प्रबंधन - Jan Samvad Admin" />

      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <Briefcase className="w-7 h-7 text-amber-600" />
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">सरकारी नौकरियां (Sarkari Jobs Management)</h1>
            <p className="text-xs text-slate-500 font-medium">भर्ती विज्ञापन का प्रबंधन</p>
          </div>
        </div>

        <PermissionGuard permission={SystemPermissions.JOBS_MANAGE}>
          <Button variant="primary" size="md" onClick={() => setIsModalOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
            नया भर्ती अलर्ट
          </Button>
        </PermissionGuard>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden">
        {jobs.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">कोई भर्ती अलर्ट उपलब्ध नहीं है।</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-900 font-black uppercase border-b border-slate-200">
                <tr>
                  <th className="p-4">पद / शीर्षक</th>
                  <th className="p-4">संस्था</th>
                  <th className="p-4">योग्यता</th>
                  <th className="p-4">अंतिम तिथि</th>
                  <th className="p-4 text-right">कार्रवाई</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {jobs.map((j: JobItem) => {
                  const id = j.id || j._id!;
                  return (
                    <tr key={id} className="hover:bg-slate-50">
                      <td className="p-4 font-bold text-slate-900 max-w-xs leading-snug">{j.title}</td>
                      <td className="p-4 text-slate-600 font-semibold">{j.organization || '-'}</td>
                      <td className="p-4 text-slate-600">{j.qualification || '-'}</td>
                      <td className="p-4 text-slate-500">{j.lastDate ? formatHindiDate(j.lastDate) : '-'}</td>
                      <td className="p-4 text-right space-x-1 whitespace-nowrap">
                        <PermissionGuard permission={SystemPermissions.JOBS_MANAGE}>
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
              <h3 className="text-lg font-black text-slate-900">नया भर्ती अलर्ट</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate({
                  title,
                  organization,
                  qualification,
                  salary,
                  vacancyCount,
                  lastDate: lastDate || undefined,
                  applicationUrl,
                  description,
                  status: 'PUBLISHED',
                });
              }}
              className="space-y-4"
            >
              <Input label="पद नाम / शीर्षक" value={title} onChange={(e) => setTitle(e.target.value)} required />
              <Input label="संस्था / विभाग" value={organization} onChange={(e) => setOrganization(e.target.value)} required />

              <div className="grid grid-cols-2 gap-2">
                <Input label="योग्यता" value={qualification} onChange={(e) => setQualification(e.target.value)} placeholder="10th / 12th / Graduate" />
                <Input label="अंतिम तिथि" type="date" value={lastDate} onChange={(e) => setLastDate(e.target.value)} />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Input label="वेतनमान" value={salary} onChange={(e) => setSalary(e.target.value)} placeholder="Level-6" />
                <Input label="कुल पद" type="number" value={vacancyCount || ''} onChange={(e) => setVacancyCount(parseInt(e.target.value, 10))} />
              </div>

              <Input label="ऑनलाइन आवेदन लिंक URL" value={applicationUrl} onChange={(e) => setApplicationUrl(e.target.value)} placeholder="https://..." />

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
