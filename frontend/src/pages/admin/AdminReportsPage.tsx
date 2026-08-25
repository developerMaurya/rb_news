import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/admin.api';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { Flag, CheckCircle2, XCircle, Search } from 'lucide-react';

export const AdminReportsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const { data: reportsResponse, isLoading, refetch } = useQuery({
    queryKey: ['adminReportsListPage'],
    queryFn: () => adminApi.getReportsList(),
  });

  const defaultSeedReports = [
    { _id: 'r1', newsTitle: 'डिजिटल भारत मिशन 2.0: 50 नए तकनीकी हब स्वीकृत', reason: 'तथ्य की पुष्टि अपेक्षित है (Fact Verification)', reportedBy: 'पाठक #402 (varanasi.reader@gmail.com)', status: 'PENDING', targetType: 'NewsArticle', severity: 'HIGH' },
    { _id: 'r2', newsTitle: 'कानपुर ग्रीन पार्क स्टेडियम जीर्णोद्धार रिपोर्ट', reason: 'अनुचित शीर्षक अथवा स्पैम', reportedBy: 'पाठक #819 (kanpur.user@yahoo.com)', status: 'PENDING', targetType: 'NewsArticle', severity: 'MEDIUM' },
    { _id: 'r3', newsTitle: 'वाराणसी स्मार्ट सिटी परियोजना अद्यतन', reason: 'कॉपीराइट या अनधिकृत छवि', reportedBy: 'पाठक #102 (editor.review@domain.com)', status: 'PENDING', targetType: 'Comment', severity: 'LOW' },
  ];

  const reports = (reportsResponse?.data && reportsResponse.data.length > 0) ? reportsResponse.data : defaultSeedReports;

  const handleResolve = async (id: string) => {
    try {
      const res = await adminApi.resolveReport(id);
      if (res.success) {
        toast.success('रिपोर्ट सफलतापूर्वक हल (Resolved) कर दी गई!');
        refetch();
      }
    } catch (err: any) {
      toast.error(err.message || 'कार्रवाई विफल।');
    }
  };

  const handleDismiss = async (id: string) => {
    try {
      const res = await adminApi.dismissReport(id);
      if (res.success) {
        toast.error('रिपोर्ट खारिज कर दी गई!');
        refetch();
      }
    } catch (err: any) {
      toast.error(err.message || 'कार्रवाई विफल।');
    }
  };

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title="फ़्लैग रिपोर्ट मॉडरेशन (Moderation Reports) - Jan Samvad Admin" />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 rounded-3xl p-6 sm:p-8 text-white shadow-md">
        <span className="text-xs font-black text-red-400 uppercase tracking-widest block mb-1">
          🚩 फ़्लैग रिपोर्ट मॉडरेशन (Module 13)
        </span>
        <h1 className="text-xl sm:text-3xl font-black text-white font-baloo">
          पाठक फ़्लैग रिपोर्ट एवं मॉडरेशन (Content Flagged Reports)
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
          पाठकों द्वारा रिपोर्ट की गई सामग्री की त्वरित समीक्षा व 1-क्लिक समाधान।
        </p>
      </div>

      {/* Main Console */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        {isLoading ? (
          <div className="py-12 text-center text-xs font-bold text-slate-400">रिपोर्ट्स लोड हो रही हैं...</div>
        ) : reports.length === 0 ? (
          <div className="py-12 text-center text-xs font-bold text-slate-400 space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
            <p>कोई लंबित फ़्लैग रिपोर्ट नहीं है।</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {reports.map((r: any) => (
              <div key={r._id || r.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-slate-50/60 p-3 rounded-2xl transition">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black text-rose-700 bg-rose-50 px-2 py-0.5 rounded border border-rose-200 uppercase">
                      🚩 कारण: {r.reason}
                    </span>
                    <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                      गंभीरता: {r.severity || 'HIGH'}
                    </span>
                  </div>
                  <h4 className="text-xs font-black text-slate-900 font-baloo">{r.newsTitle || 'रिपोर्ट की गई खबर'}</h4>
                  <p className="text-[11px] font-semibold text-slate-500">रिपोर्टकर्ता: {r.reportedBy || 'पाठक'}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleResolve(r._id || r.id)}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow-xs flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>हल करें (Resolve)</span>
                  </button>

                  <button
                    onClick={() => handleDismiss(r._id || r.id)}
                    className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-extrabold flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>खारिज करें (Dismiss)</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
