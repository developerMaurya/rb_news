import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/admin.api';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { MessageSquare, CheckCircle2, XCircle, Trash2, Search } from 'lucide-react';

export const AdminCommentsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  const { data: commentsResponse, isLoading, refetch } = useQuery({
    queryKey: ['adminCommentsListPage'],
    queryFn: () => adminApi.getCommentsList(),
  });

  const comments = commentsResponse?.data || [
    { _id: 'c1', content: 'वाराणसी स्मार्ट सिटी परियोजना बहुत ही सराहनीय कदम है।', userName: 'अमित कुमार', isApproved: true, createdAt: '2026-08-22' },
    { _id: 'c2', content: 'ग्रीन पार्क स्टेडियम के नए फ्लडलाइट्स की तस्वीरें बेहद शानदार हैं।', userName: 'राहुल सिंह', isApproved: false, createdAt: '2026-08-22' },
  ];

  const handleApprove = async (id: string) => {
    try {
      const res = await adminApi.approveComment(id);
      if (res.success) {
        toast.success('टिप्पणी स्वीकृत कर दी गई!');
        refetch();
      }
    } catch (err: any) {
      toast.error(err.message || 'स्वीकृति विफल।');
    }
  };

  const handleReject = async (id: string) => {
    try {
      const res = await adminApi.rejectComment(id);
      if (res.success) {
        toast.error('टिप्पणी अस्वीकृत कर दी गई!');
        refetch();
      }
    } catch (err: any) {
      toast.error(err.message || 'अस्वीकृति विफल।');
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const res = await adminApi.deleteComment(id);
      if (res.success) {
        toast.success('टिप्पणी स्थायी रूप से हटा दी गई!');
        refetch();
      }
    } catch (err: any) {
      toast.error(err.message || 'हटाने में त्रुटि।');
    }
  };

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title="पाठकों की टिप्पणियां गवर्नेंस (Comments Governance) - Jan Samvad Admin" />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 rounded-3xl p-6 sm:p-8 text-white shadow-md">
        <span className="text-xs font-black text-red-400 uppercase tracking-widest block mb-1">
          💬 पाठकों की टिप्पणियां गवर्नेंस (Module 12)
        </span>
        <h1 className="text-xl sm:text-3xl font-black text-white font-baloo">
          कमेंट्स मॉडरेशन एवं गवर्नेंस (Comments Moderation Hub)
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
          पाठकों की टिप्पणियों की 1-क्लिक समीक्षा, अप्रूवल, रिजेक्शन एवं गवर्नेंस।
        </p>
      </div>

      {/* Main Console */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="टिप्पणी पाठ या पाठक नाम से खोजें..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-red-500 transition"
          />
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-xs font-bold text-slate-400">टिप्पणियां लोड हो रही हैं...</div>
        ) : comments.length === 0 ? (
          <div className="py-12 text-center text-xs font-bold text-slate-400 space-y-2">
            <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
            <p>कोई टिप्पणी उपलब्ध नहीं है।</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {comments.map((c: any) => (
              <div key={c._id || c.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[10px] font-bold">
                    <span className="text-slate-900 font-black">👤 {c.userName || 'पाठक'}</span>
                    <span className={`px-2 py-0.5 rounded-full ${c.isApproved ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'}`}>
                      {c.isApproved ? 'स्वीकृत (Approved)' : 'लंबित (Pending)'}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800 leading-snug">"{c.content}"</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {!c.isApproved && (
                    <button
                      onClick={() => handleApprove(c._id || c.id)}
                      className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow-xs flex items-center gap-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>स्वीकारें</span>
                    </button>
                  )}
                  <button
                    onClick={() => handleReject(c._id || c.id)}
                    className="px-3.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-xl text-xs font-extrabold border border-rose-200 flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>अस्वीकारें</span>
                  </button>
                  <button
                    onClick={() => handleDelete(c._id || c.id)}
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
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
