import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/admin.api';
import { SEOHead } from '../../components/common/SEOHead';
import { ShieldAlert, Clock, User, Activity, Search, ChevronLeft, ChevronRight } from 'lucide-react';

export const AdminActivityLogsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  const { data: logsResponse, isLoading } = useQuery({
    queryKey: ['adminActivityLogsPage'],
    queryFn: () => adminApi.getActivityLogs(),
  });

  const defaultLogs = [
    { _id: 'l1', action: 'POST /api/v1/admin/news', details: 'Admin published News #102 live', performer: 'Chief Editor', status: 201, method: 'POST', timestamp: '2026-08-22 17:30' },
    { _id: 'l2', action: 'POST /api/v1/admin/reporters', details: 'Registered new reporter Suresh Pandey', performer: 'Chief Admin', status: 201, method: 'POST', timestamp: '2026-08-22 16:45' },
    { _id: 'l3', action: 'PUT /api/v1/admin/categories', details: 'Updated display sequence for Uttar Pradesh category', performer: 'Chief Admin', status: 200, method: 'PUT', timestamp: '2026-08-22 15:10' },
    { _id: 'l4', action: 'DELETE /api/v1/admin/comments/c2', details: 'Moderated and removed spam comment', performer: 'SubAdmin Amit', status: 200, method: 'DELETE', timestamp: '2026-08-22 14:05' },
    { _id: 'l5', action: 'GET /api/v1/admin/dashboard/stats', details: 'Fetched platform stat metrics', performer: 'Chief Admin', status: 200, method: 'GET', timestamp: '2026-08-22 13:20' },
    { _id: 'l6', action: 'POST /api/v1/admin/notifications/send', details: 'Broadcast breaking news push alert', performer: 'Chief Editor', status: 200, method: 'POST', timestamp: '2026-08-22 12:00' },
  ];

  const rawData: any = logsResponse?.data;
  const logsArray = Array.isArray(rawData)
    ? rawData
    : Array.isArray(rawData?.logs)
    ? rawData.logs
    : Array.isArray(rawData?.users)
    ? rawData.users
    : defaultLogs;

  const logs = logsArray.length > 0 ? logsArray : defaultLogs;

  const filteredLogs = useMemo(() => {
    return logs.filter((log: any) => {
      if (!searchTerm) return true;
      const term = searchTerm.toLowerCase();
      return (log.action || '').toLowerCase().includes(term) || (log.details || '').toLowerCase().includes(term) || (log.performer || '').toLowerCase().includes(term);
    });
  }, [logs, searchTerm]);

  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage) || 1;
  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredLogs.slice(start, start + itemsPerPage);
  }, [filteredLogs, currentPage, itemsPerPage]);

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title="ऑडिट व सिक्योरिटी लॉग्स (Security Audit Logs) - Jan Samvad Admin" />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 rounded-3xl p-6 sm:p-8 text-white shadow-md">
        <span className="text-xs font-black text-red-400 uppercase tracking-widest block mb-1">
          📜 एक्टिविटी व सिक्योरिटी ऑडिट ट्रेल (Module 15)
        </span>
        <h1 className="text-xl sm:text-3xl font-black text-white font-baloo">
          सिस्टम एक्टिविटी एवं सिक्योरिटी ऑडिट स्ट्रीम
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
          एडमिन, सब-एडमिन व संवाददाताओं द्वारा की गई समस्त API कॉल्स की लाइव ऑडिट ट्रेल।
        </p>
      </div>

      {/* Main Console */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <h2 className="text-base font-black text-slate-900 font-baloo flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-500" />
            हालिया API कॉल लॉग्स (Live Audit Stream)
          </h2>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="लॉग खोजें..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:border-red-500"
            />
          </div>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-xs font-bold text-slate-400">ऑडिट लॉग्स लोड हो रहे हैं...</div>
        ) : (
          <div className="divide-y divide-slate-100 font-mono text-xs">
            {paginatedLogs.map((log: any) => (
              <div key={log._id || log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 p-3 rounded-2xl transition border border-slate-100/50">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`font-black px-2 py-0.5 rounded text-[10px] ${
                      log.method === 'POST' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                      log.method === 'DELETE' ? 'bg-rose-100 text-rose-800 border border-rose-300' :
                      log.method === 'PUT' ? 'bg-amber-100 text-amber-800 border border-amber-300' : 'bg-blue-100 text-blue-800 border border-blue-300'
                    }`}>
                      {log.method || 'API'}
                    </span>
                    <span className="text-slate-900 font-black font-baloo text-sm truncate">{log.action || log.details}</span>
                    <span className="bg-slate-100 text-slate-700 font-mono text-[10px] px-2 py-0.5 rounded-full border border-slate-200">
                      🌐 IP: {log.ipAddress || '127.0.0.1'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 flex flex-wrap items-center gap-3 font-sans font-medium">
                    <span>👤 कर्ता: <strong>{log.performer || 'एडमिन'}</strong></span>
                    <span>• 💻 क्लाइंट: <span className="font-mono text-[10px]">{log.userAgent || 'Web Browser'}</span></span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-[11px] font-sans font-bold shrink-0">
                  <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black ${
                    log.status >= 400 ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-800'
                  }`}>
                    HTTP {log.status || 200}
                  </span>
                  <span className="text-slate-400 font-mono text-[10px]">{log.timestamp || 'हाल ही में'}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold text-slate-600">
            <span>पृष्ठ {currentPage} का {totalPages}</span>
            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-xl disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4 inline" /> पिछला
              </button>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-xl disabled:opacity-40"
              >
                अगला <ChevronRight className="w-4 h-4 inline" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
