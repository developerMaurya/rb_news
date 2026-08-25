import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { newsletterApi, NewsletterSubscriberItem } from '../../api/newsletter.api';
import { toast } from '../../stores/toastStore';
import { formatHindiDate } from '../../utils/dateFormatter';
import { Mail, Search, Trash2, ShieldCheck, RefreshCw, Download } from 'lucide-react';

export const AdminNewsletterTab: React.FC = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');

  const { data: response, isLoading, isError, refetch } = useQuery({
    queryKey: ['adminNewsletterSubscribers'],
    queryFn: () => newsletterApi.getSubscribers({ limit: 200 }),
    staleTime: 1000 * 60 * 2,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => newsletterApi.deleteSubscriber(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminNewsletterSubscribers'] });
      toast.success('सब्सक्राइबर हटा दिया गया!');
    },
    onError: (err: any) => {
      toast.error(err?.message || 'हटाने में विफल');
    },
  });

  const subscribers: NewsletterSubscriberItem[] = response?.data || [];

  const filteredSubscribers = subscribers.filter((sub) =>
    sub.email.toLowerCase().includes(searchTerm.toLowerCase().trim())
  );

  const handleExportCsv = () => {
    if (subscribers.length === 0) {
      toast.error('निर्यात हेतु कोई सब्सक्राइबर डेटा नहीं है');
      return;
    }
    const headers = 'Email,Source,Status,Date\n';
    const rows = subscribers
      .map((s) => `"${s.email}","${s.source || 'FOOTER'}","${s.status || 'ACTIVE'}","${s.createdAt || ''}"`)
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `newsletter_subscribers_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6 font-hindi">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 text-white p-6 rounded-3xl shadow-md flex flex-wrap items-center justify-between gap-4 border border-amber-900/40">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-amber-600/30 rounded-2xl flex items-center justify-center border border-amber-500/40">
            <Mail className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-white font-baloo">
              न्यूज़लेटर इन्क्वायरी एवं सब्सक्राइबर्स (Newsletter Inquiries)
            </h1>
            <p className="text-xs text-slate-300 font-medium mt-0.5">
              वेबसाइट फुटर से प्राप्त ईमेल सब्सक्रिप्शन इन्क्वायरी की रीयल-टाइम सूची
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => refetch()}
            className="p-2.5 bg-slate-800 hover:bg-slate-700 text-amber-300 rounded-xl transition border border-slate-700 flex items-center gap-1 text-xs font-bold"
            title="रिफ्रेश करें"
          >
            <RefreshCw className="w-4 h-4" />
            <span>रीलोड</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="px-4 py-2.5 bg-amber-600 hover:bg-amber-500 text-white rounded-xl text-xs font-black transition flex items-center gap-2 shadow-sm"
          >
            <Download className="w-4 h-4" />
            <span>CSV डाउनलोड (Export)</span>
          </button>
        </div>
      </div>

      {/* Metrics Row & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-amber-50 rounded-xl border border-amber-200">
            <span className="text-[10px] font-bold text-amber-800 uppercase block">कुल इन्क्वायरी</span>
            <span className="text-xl font-black text-amber-900 font-baloo">{subscribers.length}</span>
          </div>
          <div className="px-4 py-2 bg-emerald-50 rounded-xl border border-emerald-200">
            <span className="text-[10px] font-bold text-emerald-800 uppercase block">सक्रिय (Active)</span>
            <span className="text-xl font-black text-emerald-900 font-baloo">
              {subscribers.filter((s) => s.status !== 'UNSUBSCRIBED').length}
            </span>
          </div>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ईमेल से खोजें..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Subscribers Data Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-xs font-bold text-slate-500">
            इन्क्वायरी डेटा लोड हो रहा है...
          </div>
        ) : isError ? (
          <div className="p-8 text-center text-xs font-bold text-rose-500">
            इन्क्वायरी लोड करने में विफलता आई।
          </div>
        ) : filteredSubscribers.length === 0 ? (
          <div className="p-12 text-center space-y-2">
            <Mail className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-black text-slate-700">कोई इन्क्वायरी प्राप्त नहीं हुई है</h3>
            <p className="text-xs text-slate-400 font-medium">
              जब भी यूजर फुटर न्यूज़लेटर फॉर्म भरेगा, यहाँ ऑटोमैटिक सूची आ जाएगी।
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-hindi">
              <thead className="bg-slate-900 text-slate-200 text-[11px] font-black uppercase tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-4">#</th>
                  <th className="p-4">ईमेल पता (Subscriber Email)</th>
                  <th className="p-4">स्रोत (Source)</th>
                  <th className="p-4">स्थिति (Status)</th>
                  <th className="p-4">पंजीकरण दिनांक (Subscribed Date)</th>
                  <th className="p-4 text-right">कार्रवाई (Action)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-bold text-slate-800">
                {filteredSubscribers.map((sub, idx) => {
                  const id = sub.id || sub._id!;
                  return (
                    <tr key={id || idx} className="hover:bg-amber-50/40 transition">
                      <td className="p-4 text-slate-400 font-medium">{idx + 1}</td>
                      <td className="p-4 font-black text-slate-900 flex items-center gap-2">
                        <Mail className="w-4 h-4 text-amber-600 shrink-0" />
                        <span>{sub.email}</span>
                      </td>
                      <td className="p-4">
                        <span className="bg-slate-100 text-slate-700 px-2.5 py-1 rounded-md text-[10px] font-black border border-slate-200">
                          {sub.source || 'FOOTER_SIGNUP'}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full text-[10px] font-black flex items-center gap-1 w-fit">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          <span>{sub.status || 'ACTIVE'}</span>
                        </span>
                      </td>
                      <td className="p-4 text-slate-500 font-semibold">
                        {sub.createdAt ? formatHindiDate(sub.createdAt) : 'हाल ही में'}
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => deleteMutation.mutate(id)}
                          className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-lg transition"
                          title="सब्सक्राइबर हटाएं"
                        >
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
    </div>
  );
};
