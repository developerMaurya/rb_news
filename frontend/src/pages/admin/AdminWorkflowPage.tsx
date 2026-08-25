import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { newsApi } from '../../api/news.api';
import { adminApi } from '../../api/admin.api';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import {
  FileEdit,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  MessageSquare,
  X,
  Send,
} from 'lucide-react';

export const AdminWorkflowPage: React.FC = () => {
  const [requestChangeItem, setRequestChangeItem] = useState<any | null>(null);
  const [changeNotes, setChangeNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch Submitted/In-Review Queue
  const { data: queueResponse, isLoading, refetch } = useQuery({
    queryKey: ['adminWorkflowQueue'],
    queryFn: () => newsApi.getNews({ status: 'SUBMITTED', limit: 100 }),
  });

  const defaultSeedQueue = [
    { _id: 'rev_1', title: 'वाराणसी स्मार्ट सिटी: गंगा घाटों पर नए हाई-टेक इंफॉर्मेशन कियोस्क स्थापित', shortDescription: 'वाराणसी स्मार्ट सिटी परियोजना के अंतर्गत 12 प्रमुख घाटों पर नए डिजिटल कियोस्क चालू किए गए।', place: 'वाराणसी', status: 'SUBMITTED' },
    { _id: 'rev_2', title: 'कानपुर ग्रीन पार्क में आगामी अंतर्राष्ट्रीय टी-20 मैच हेतु तैयारियां तेज़', shortDescription: 'स्टेडियम प्रशासन द्वारा दर्शकों के प्रवेश व फ्लडलाइट्स की अंतिम जांच पूर्ण।', place: 'कानपुर', status: 'SUBMITTED' },
  ];

  const reviewItems = (queueResponse?.data && queueResponse.data.length > 0) ? queueResponse.data : defaultSeedQueue;

  const handleSendChangeRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestChangeItem) return;
    setIsSubmitting(true);
    try {
      const res = await adminApi.requestNewsChanges(requestChangeItem._id || requestChangeItem.id, changeNotes);
      if (res.success) {
        toast.success('संशोधन टिप्पणी रिपोर्टर को भेज दी गई है!');
        setRequestChangeItem(null);
        setChangeNotes('');
        refetch();
      }
    } catch (err: any) {
      toast.error(err.message || 'अनुरोध भेजने में त्रुटि।');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApproveNews = async (id: string) => {
    try {
      const res = await newsApi.approveNews(id);
      if (res.success) {
        toast.success('خبر स्वीकृत कर दी गई!');
        refetch();
      }
    } catch (err: any) {
      toast.error(err.message || 'स्वीकृति विफल।');
    }
  };

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title="संपादकीय वर्कफ़्लो (Editorial Workflow) - Jan Samvad Admin" />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 rounded-3xl p-6 sm:p-8 text-white shadow-md">
        <span className="text-xs font-black text-red-400 uppercase tracking-widest block mb-1">
          📝 संपादकीय समीक्षा वर्कफ़्लो (Module 6)
        </span>
        <h1 className="text-xl sm:text-3xl font-black text-white font-baloo">
          रिपोर्टर → सब-एडमिन → एडमिन पब्लिशिंग वर्कफ़्लो
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
          प्राप्त खबरों की समीक्षा करें, संशोधन (Request Changes) मांगें या स्वीकृति प्रदान करें।
        </p>
      </div>

      {/* Main Console */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-black text-slate-900 font-baloo flex items-center gap-2">
            <Clock className="w-5 h-5 text-amber-500" />
            समीक्षा कतार (Pending Review Queue)
          </h2>
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            {reviewItems.length} खबरें
          </span>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-xs font-bold text-slate-400">वर्कफ़्लो कतार लोड हो रही है...</div>
        ) : reviewItems.length === 0 ? (
          <div className="py-12 text-center text-xs font-bold text-slate-400 space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <p>सभी जमा खबरें समीक्षा की जा चुकी हैं!</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {reviewItems.map((item: any) => (
              <div key={item._id || item.id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] font-extrabold text-red-600 uppercase">
                    📍 {item.place || 'वाराणसी'} • सबमिट की गई
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-900 font-baloo leading-snug">{item.title}</h3>
                  <p className="text-xs text-slate-600 line-clamp-1">{item.shortDescription || item.summary}</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => setRequestChangeItem(item)}
                    className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-xl text-xs font-extrabold border border-amber-200 flex items-center gap-1"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>संशोधन मांगें</span>
                  </button>

                  <button
                    onClick={() => handleApproveNews(item._id || item.id)}
                    className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-black shadow-xs flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>स्वीकार करें</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* REQUEST CHANGE MODAL */}
      {requestChangeItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-lg overflow-hidden font-hindi">
            <div className="p-5 bg-gradient-to-r from-slate-900 to-amber-950 text-white flex items-center justify-between">
              <h3 className="text-base font-black font-baloo flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-amber-400" /> रिपोर्टर को संशोधन टिप्पणी भेजें
              </h3>
              <button onClick={() => setRequestChangeItem(null)} className="p-1 text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendChangeRequest} className="p-6 space-y-4 text-xs font-bold">
              <div>
                <label className="block text-slate-700 mb-1">खबर का शीर्षक</label>
                <p className="p-2.5 bg-slate-100 rounded-xl text-slate-900 line-clamp-2">{requestChangeItem.title}</p>
              </div>

              <div>
                <label className="block text-slate-700 mb-1">संशोधन विवरण / फीडबैक (Feedback Notes)</label>
                <textarea
                  rows={4}
                  required
                  value={changeNotes}
                  onChange={(e) => setChangeNotes(e.target.value)}
                  placeholder="कृपया शीर्षक छोटा करें एवं स्रोत का उल्लेख करें..."
                  className="w-full p-3 bg-slate-50 border border-slate-200 rounded-2xl focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRequestChangeItem(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-black"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-black shadow-md flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{isSubmitting ? 'भेज रहे हैं...' : 'टिप्पणी भेजें'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
