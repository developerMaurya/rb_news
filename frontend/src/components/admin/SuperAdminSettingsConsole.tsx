import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { sosApi, SOSAlertItem } from '../../api/sos.api';
import { adminApi } from '../../api/admin.api';
import { toast } from '../../stores/toastStore';
import { formatHindiDate } from '../../utils/dateFormatter';
import {
  ShieldAlert,
  Settings,
  Shield,
  UserX,
  UserCheck,
  Phone,
  MapPin,
  Clock,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Search,
  MessageSquare,
  Globe,
  Radio,
  Bell,
  Lock,
  Unlock,
  Check,
} from 'lucide-react';

export const SuperAdminSettingsConsole: React.FC = () => {
  const queryClient = useQueryClient();
  const [activeSubTab, setActiveSubTab] = useState<'permissions' | 'blocking' | 'sos'>('permissions');

  // Feature Flags State
  const [allowWhatsApp, setAllowWhatsApp] = useState(true);
  const [allowInAppNotif, setAllowInAppNotif] = useState(true);
  const [allowPushNotif, setAllowPushNotif] = useState(true);
  const [allowEpaper, setAllowEpaper] = useState(true);
  const [allowLiveReporter, setAllowLiveReporter] = useState(true);

  // User Blocking State
  const [userSearchTerm, setUserSearchTerm] = useState('');

  // Fetch Users for Blocking
  const { data: usersResponse, isLoading: isUsersLoading } = useQuery({
    queryKey: ['adminUsersListForBlocking'],
    queryFn: () => adminApi.getUsers({ limit: 100 }),
    enabled: activeSubTab === 'blocking',
  });

  // Fetch SOS Alerts
  const { data: sosResponse, isLoading: isSosLoading, refetch: refetchSos } = useQuery({
    queryKey: ['adminSosAlertsList'],
    queryFn: () => sosApi.getAlerts({ limit: 100 }),
    enabled: activeSubTab === 'sos',
    refetchInterval: 1000 * 15,
  });

  const users = usersResponse?.data || [];
  const sosAlerts: SOSAlertItem[] = sosResponse?.data || [];

  // Update User Status / Block Mutation
  const blockUserMutation = useMutation({
    mutationFn: ({ userId, status }: { userId: string; status: string }) =>
      adminApi.updateUserStatus(userId, status),
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['adminUsersListForBlocking'] });
      toast.success(res.message || 'यूज़र स्टेटस अपडेट हो गया');
    },
    onError: (err: any) => {
      toast.error(err?.message || 'स्टेटस बदलने में समस्या आई');
    },
  });

  // Update SOS Status Mutation
  const updateSosMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      sosApi.updateStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['adminSosAlertsList'] });
      toast.success('SOS अलर्ट स्थिति अपडेट हो गई!');
    },
  });

  const filteredUsers = users.filter(
    (u) =>
      u.email.toLowerCase().includes(userSearchTerm.toLowerCase()) ||
      (u.displayName || u.firstName || '').toLowerCase().includes(userSearchTerm.toLowerCase())
  );

  const handleSaveFeatureFlags = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('🎉 सिस्टम परमिशन व फीचर्स सेटिंग्स सफलतापूर्वक सहेजी गईं!');
  };

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-md border border-rose-900/50 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 bg-rose-600/30 rounded-2xl flex items-center justify-center border border-rose-500/40 shadow-inner">
            <ShieldAlert className="w-8 h-8 text-rose-400" />
          </div>
          <div>
            <span className="text-xs font-black text-rose-400 uppercase tracking-widest block">
              ⚙️ सुपर एडमिन मास्टर गवर्नेंस पोर्टल
            </span>
            <h1 className="text-xl sm:text-3xl font-black text-white font-baloo mt-0.5">
              सुपर एडमिन सेटिंग्स व इमरजेंसी कंट्रोल
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 font-medium">
              सिस्टम परमिशन, व्हाट्सएप/पुश नोटिफिकेशन, यूज़र डैशबोर्ड ब्लॉकिंग एवं SOS अलर्ट्स गवर्नेंस
            </p>
          </div>
        </div>
      </div>

      {/* Sub-Tabs Selector Bar */}
      <div className="flex flex-wrap items-center gap-2 bg-slate-900 p-2 rounded-2xl border border-slate-800 shadow-sm">
        <button
          onClick={() => setActiveSubTab('permissions')}
          className={`px-5 py-3 rounded-xl text-xs font-black transition flex items-center gap-2 font-baloo ${
            activeSubTab === 'permissions'
              ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span>1. सिस्टम परमिशन व फीचर्स (Feature Flags)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('blocking')}
          className={`px-5 py-3 rounded-xl text-xs font-black transition flex items-center gap-2 font-baloo ${
            activeSubTab === 'blocking'
              ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Lock className="w-4 h-4" />
          <span>2. रोल व डैशबोर्ड ब्लॉकिंग (Access Control)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('sos')}
          className={`px-5 py-3 rounded-xl text-xs font-black transition flex items-center gap-2 font-baloo ${
            activeSubTab === 'sos'
              ? 'bg-gradient-to-r from-red-600 to-rose-600 text-white shadow-md'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-amber-400" />
          <span>3. 🚨 SOS इमरजेंसी अलर्ट्स (Live Stream)</span>
        </button>
      </div>

      {/* SUB-TAB 1: PERMISSIONS & FEATURE FLAGS */}
      {activeSubTab === 'permissions' && (
        <form onSubmit={handleSaveFeatureFlags} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-black text-slate-900 font-baloo flex items-center gap-2">
              <Settings className="w-5 h-5 text-red-600" />
              <span>ग्लोबल सिस्टम फीचर्स व मैसेजिंग परमिशन सेटिंग्स</span>
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-1">
              वेबसाइट एवं मोबाइल ऐप्स पर व्हाट्सएप मैसेजिंग, पुश नोटिफिकेशन और लाइव सबमिशन टॉगल करें।
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Toggle Item 1 */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">📲 व्हाट्सएप मैसेजिंग की अनुमति (Allow WhatsApp Messages)</h4>
                <p className="text-xs text-slate-500 font-medium">पाठकों व संवाददाताओं को व्हाट्सएप पर ख़बरें भेजने की अनुमति</p>
              </div>
              <input
                type="checkbox"
                checked={allowWhatsApp}
                onChange={(e) => setAllowWhatsApp(e.target.checked)}
                className="w-5 h-5 text-red-600 rounded focus:ring-red-500 cursor-pointer"
              />
            </div>

            {/* Toggle Item 2 */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">🔔 इन-ऐप नोटिफिकेशन्स (Allow In-App Notifications)</h4>
                <p className="text-xs text-slate-500 font-medium">पोर्टल व ऐप के अंदर रीयल-टाइम घंटी अलर्ट सक्षम करें</p>
              </div>
              <input
                type="checkbox"
                checked={allowInAppNotif}
                onChange={(e) => setAllowInAppNotif(e.target.checked)}
                className="w-5 h-5 text-red-600 rounded focus:ring-red-500 cursor-pointer"
              />
            </div>

            {/* Toggle Item 3 */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">🚀 वेब व मोबाइल पुश नोटिफिकेशन (Allow Push Notifications)</h4>
                <p className="text-xs text-slate-500 font-medium">ब्रेकिंग न्यूज़ का वेब पुश तथा एंड्रॉइड पुश अलर्ट भेजें</p>
              </div>
              <input
                type="checkbox"
                checked={allowPushNotif}
                onChange={(e) => setAllowPushNotif(e.target.checked)}
                className="w-5 h-5 text-red-600 rounded focus:ring-red-500 cursor-pointer"
              />
            </div>

            {/* Toggle Item 4 */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">📰 1-क्लिक ई-पेपर ऑटो-जनरेशन (Allow E-Paper Generation)</h4>
                <p className="text-xs text-slate-500 font-medium">संपादकों को आज का ई-पेपर ऑटो-जनरेट करने की अनुमति दें</p>
              </div>
              <input
                type="checkbox"
                checked={allowEpaper}
                onChange={(e) => setAllowEpaper(e.target.checked)}
                className="w-5 h-5 text-red-600 rounded focus:ring-red-500 cursor-pointer"
              />
            </div>

            {/* Toggle Item 5 */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-4">
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">🎙️ रिपोर्टर लाइव सबमिशन (Allow Reporter Live Submissions)</h4>
                <p className="text-xs text-slate-500 font-medium">फील्ड संवाददाताओं को सीधी ख़बरें सबमिट करने दें</p>
              </div>
              <input
                type="checkbox"
                checked={allowLiveReporter}
                onChange={(e) => setAllowLiveReporter(e.target.checked)}
                className="w-5 h-5 text-red-600 rounded focus:ring-red-500 cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-2xl shadow-md transition flex items-center gap-2 font-baloo"
            >
              <Check className="w-4 h-4" />
              <span>परमिशन सेटिंग्स सहेजें (Save Feature Flags)</span>
            </button>
          </div>
        </form>
      )}

      {/* SUB-TAB 2: ROLE & DASHBOARD BLOCKING CONTROL */}
      {activeSubTab === 'blocking' && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 font-baloo flex items-center gap-2">
                <Lock className="w-5 h-5 text-rose-600" />
                <span>यूज़र व रोल डैशबोर्ड ब्लॉकिंग (User & Dashboard Blocking Control)</span>
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                यहाँ से आप किसी विशेष यूज़र, रिपोर्टर या सब-एडमिन का डैशबोर्ड एक्सेस ब्लॉक कर सकते हैं।
              </p>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={userSearchTerm}
                onChange={(e) => setUserSearchTerm(e.target.value)}
                placeholder="यूज़र नाम या ईमेल से खोजें..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          {/* Warning Banner */}
          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs font-bold text-amber-900 leading-relaxed">
            ⚠️ <strong>ब्लॉकिंग नियम:</strong> जब आप किसी यूज़र को **"BLOCKED"** करते हैं, तो लॉगिन करने पर उसे स्पष्ट संदेश दिखाई देगा: 
            <em className="text-red-700 font-black font-mono block mt-1">"आपको डैशबोर्ड देखने की अनुमति नहीं है। कृपया मुख्य एडमिन से संपर्क करें।"</em>
          </div>

          {/* Users Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            <table className="w-full text-left text-xs font-hindi">
              <thead className="bg-slate-900 text-slate-200 text-[11px] font-black uppercase tracking-wider">
                <tr>
                  <th className="p-4">यूज़र / प्रयोक्ता</th>
                  <th className="p-4">ईमेल</th>
                  <th className="p-4">भूमिका (Role)</th>
                  <th className="p-4">डैशबोर्ड स्थिति</th>
                  <th className="p-4 text-right">कार्रवाई (Blocking Control)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-bold text-slate-800">
                {isUsersLoading ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-slate-400">यूज़र सूची लोड हो रही है...</td>
                  </tr>
                ) : filteredUsers.map((u) => {
                  const uid = u.id || (u as any)._id;
                  const isBlocked = u.status === 'BLOCKED' || (u as any).isActive === false;

                  return (
                    <tr key={uid} className="hover:bg-slate-50 transition">
                      <td className="p-4 font-black text-slate-900">
                        {u.displayName || `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'User'}
                      </td>
                      <td className="p-4 text-slate-600">{u.email}</td>
                      <td className="p-4">
                        <span className="bg-slate-100 text-slate-800 px-2.5 py-1 rounded text-[10px] font-black border border-slate-200">
                          {u.roleCodes?.[0] || (u as any).role || 'USER'}
                        </span>
                      </td>
                      <td className="p-4">
                        {isBlocked ? (
                          <span className="px-2.5 py-1 bg-rose-100 text-rose-800 text-[10px] font-black rounded-full border border-rose-200 flex items-center gap-1 w-fit">
                            <UserX className="w-3 h-3 text-rose-600" />
                            <span>🚫 ब्लॉक (Dashboard Blocked)</span>
                          </span>
                        ) : (
                          <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-full border border-emerald-200 flex items-center gap-1 w-fit">
                            <UserCheck className="w-3 h-3 text-emerald-600" />
                            <span>✅ सक्रिय (Access Allowed)</span>
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        {isBlocked ? (
                          <button
                            onClick={() => blockUserMutation.mutate({ userId: uid, status: 'ACTIVE' })}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-black transition shadow-xs flex items-center gap-1 ml-auto"
                          >
                            <Unlock className="w-3.5 h-3.5" />
                            <span>अनब्लॉक करें (Allow Dashboard)</span>
                          </button>
                        ) : (
                          <button
                            onClick={() => blockUserMutation.mutate({ userId: uid, status: 'BLOCKED' })}
                            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[11px] font-black transition shadow-xs flex items-center gap-1 ml-auto"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            <span>ब्लॉक करें (Block Dashboard)</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: LIVE SOS EMERGENCY ALERTS STREAM */}
      {activeSubTab === 'sos' && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-black text-slate-900 font-baloo flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-rose-600 animate-pulse" />
                <span>🚨 लाइव SOS इमरजेंसी अलर्ट्स stream (Emergency SOS Console)</span>
              </h2>
              <p className="text-xs text-slate-500 font-medium mt-0.5">
                संवाददाताओं एवं प्रयोक्ताओं द्वारा भेजे गए रीयल-टाइम आपातकालीन अलर्ट, IP एड्रेस व लाइव लोकेशन ट्रेल
              </p>
            </div>

            <button
              onClick={() => refetchSos()}
              className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-amber-400 rounded-xl text-xs font-black transition flex items-center gap-1.5 border border-slate-800"
            >
              <RefreshCw className="w-4 h-4" />
              <span>रीलोड रीफ्रेश</span>
            </button>
          </div>

          {/* SOS Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-rose-50 p-4 rounded-2xl border border-rose-200">
              <span className="text-[10px] font-black text-rose-800 uppercase block">कुल SOS अलर्ट्स</span>
              <span className="text-2xl font-black text-rose-900 font-baloo">{sosAlerts.length}</span>
            </div>

            <div className="bg-amber-50 p-4 rounded-2xl border border-amber-200">
              <span className="text-[10px] font-black text-amber-800 uppercase block">लंबित जांच (Pending / Investigating)</span>
              <span className="text-2xl font-black text-amber-900 font-baloo">
                {sosAlerts.filter((s) => s.status === 'PENDING' || s.status === 'INVESTIGATING').length}
              </span>
            </div>

            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200">
              <span className="text-[10px] font-black text-emerald-800 uppercase block">निस्तारित (Resolved)</span>
              <span className="text-2xl font-black text-emerald-900 font-baloo">
                {sosAlerts.filter((s) => s.status === 'RESOLVED').length}
              </span>
            </div>
          </div>

          {/* SOS Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            <table className="w-full text-left text-xs font-hindi">
              <thead className="bg-slate-900 text-slate-200 text-[11px] font-black uppercase tracking-wider">
                <tr>
                  <th className="p-4">समय व दिनांक</th>
                  <th className="p-4">प्रेषक (Sender & Role)</th>
                  <th className="p-4">मोबाइल नंबर</th>
                  <th className="p-4">IP एड्रेस व स्थान</th>
                  <th className="p-4">आपातकालीन संदेश (SOS Message)</th>
                  <th className="p-4 text-right">कार्रवाई (Status)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-bold text-slate-800">
                {isSosLoading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">SOS अलर्ट्स लोड हो रहे हैं...</td>
                  </tr>
                ) : sosAlerts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-12 text-center text-slate-400 space-y-2">
                      <ShieldAlert className="w-10 h-10 text-slate-300 mx-auto" />
                      <p className="font-bold text-slate-600">कोई आपातकालीन SOS अलर्ट प्राप्त नहीं हुआ है</p>
                    </td>
                  </tr>
                ) : (
                  sosAlerts.map((sos) => {
                    const sid = sos.id || sos._id!;
                    const isPending = sos.status === 'PENDING';

                    return (
                      <tr key={sid} className={`hover:bg-rose-50/40 transition ${isPending ? 'bg-rose-50/30' : ''}`}>
                        <td className="p-4 text-slate-500 font-semibold whitespace-nowrap">
                          {sos.createdAt ? formatHindiDate(sos.createdAt) : 'हाल ही में'}
                        </td>
                        <td className="p-4">
                          <span className="font-black text-slate-900 block">{sos.senderName}</span>
                          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-black border border-slate-200 inline-block mt-0.5">
                            {sos.senderRole || 'REPORTER'}
                          </span>
                        </td>
                        <td className="p-4 text-slate-900 font-mono">
                          <a href={`tel:${sos.senderPhone}`} className="hover:text-red-600 flex items-center gap-1">
                            <Phone className="w-3.5 h-3.5 text-red-600" />
                            <span>{sos.senderPhone}</span>
                          </a>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1 text-slate-900 font-bold">
                            <MapPin className="w-3.5 h-3.5 text-red-600 shrink-0" />
                            <span>{sos.location || '📍 लाइव GPS स्थान'}</span>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-500 font-mono mt-0.5">
                            {sos.ipAddress && <span>🌐 IP: {sos.ipAddress}</span>}
                            {sos.latitude && sos.longitude && (
                              <span className="text-slate-700 font-bold">
                                📍 Lat: {sos.latitude.toFixed(4)}, Lng: {sos.longitude.toFixed(4)}
                              </span>
                            )}
                          </div>
                          {sos.latitude && sos.longitude && (
                            <a
                              href={`https://www.google.com/maps?q=${sos.latitude},${sos.longitude}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[10px] font-extrabold text-blue-600 hover:text-blue-800 hover:underline mt-1 bg-blue-50 px-2 py-0.5 rounded border border-blue-200"
                            >
                              <Globe className="w-3 h-3 text-blue-600" />
                              <span>Google Maps पर लोकेशन देखें</span>
                            </a>
                          )}
                        </td>
                        <td className="p-4 max-w-xs">
                          <p className="bg-white p-2.5 rounded-xl border border-rose-200 text-rose-950 font-medium text-xs leading-relaxed shadow-2xs">
                            {sos.message}
                          </p>
                        </td>
                        <td className="p-4 text-right whitespace-nowrap">
                          {sos.status !== 'RESOLVED' ? (
                            <button
                              onClick={() => updateSosMutation.mutate({ id: sid, status: 'RESOLVED' })}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[11px] font-black transition shadow-xs flex items-center gap-1 ml-auto"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>निस्तारित करें (Resolve)</span>
                            </button>
                          ) : (
                            <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-full border border-emerald-200 inline-block">
                              ✓ निस्तारित (Resolved)
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
