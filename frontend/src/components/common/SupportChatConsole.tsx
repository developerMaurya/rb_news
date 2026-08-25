import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supportTicketApi, SupportTicketItem, SupportMessageItem } from '../../api/supportTicket.api';
import { useAuthStore } from '../../stores/authStore';
import { toast } from '../../stores/toastStore';
import { formatHindiDate } from '../../utils/dateFormatter';
import {
  MessageSquare,
  Send,
  Plus,
  Image as ImageIcon,
  CheckCircle2,
  Clock,
  User,
  Shield,
  ShieldCheck,
  RefreshCw,
  Search,
  X,
  ExternalLink,
  ChevronRight,
  Filter,
} from 'lucide-react';

interface SupportChatConsoleProps {
  currentRole: 'REPORTER' | 'SUB_ADMIN' | 'ADMIN';
}

export const SupportChatConsole: React.FC<SupportChatConsoleProps> = ({ currentRole }) => {
  const queryClient = useQueryClient();
  const { user } = useAuthStore();

  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const [filterRecipientRole, setFilterRecipientRole] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Create Ticket Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newSubject, setNewSubject] = useState('');
  const [newMessage, setNewMessage] = useState('');
  const [newRecipientRole, setNewRecipientRole] = useState<string>(
    currentRole === 'REPORTER' ? 'SUB_ADMIN' : 'ADMIN'
  );
  const [newAttachmentUrl, setNewAttachmentUrl] = useState('');
  const [newPriority, setNewPriority] = useState('MEDIUM');

  // Reply Input State
  const [replyText, setReplyText] = useState('');
  const [replyAttachmentUrl, setReplyAttachmentUrl] = useState('');
  const [showAttachmentInput, setShowAttachmentInput] = useState(false);

  // Fetch Tickets
  const { data: ticketsResponse, isLoading, refetch } = useQuery({
    queryKey: ['supportTicketsList', currentRole, statusFilter],
    queryFn: () =>
      supportTicketApi.getTickets({
        status: statusFilter === 'ALL' ? undefined : statusFilter,
        recipientRole: filterRecipientRole === 'ALL' ? undefined : filterRecipientRole,
      }),
    staleTime: 1000 * 30,
  });

  const tickets: SupportTicketItem[] = ticketsResponse?.data || [];

  // Filtered tickets
  const filteredTickets = tickets.filter((t) => {
    const matchSearch =
      t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.senderName.toLowerCase().includes(searchQuery.toLowerCase());
    return matchSearch;
  });

  const activeTicket = tickets.find((t) => (t.id || t._id) === selectedTicketId) || filteredTickets[0];

  // Create Ticket Mutation
  const createMutation = useMutation({
    mutationFn: supportTicketApi.createTicket,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['supportTicketsList'] });
      toast.success(res.message || 'सपोर्ट टिकेट भेजा गया!');
      setIsCreateModalOpen(false);
      setNewSubject('');
      setNewMessage('');
      setNewAttachmentUrl('');
      if (res.data) {
        setSelectedTicketId(res.data.id || res.data._id || null);
      }
    },
    onError: (err: any) => {
      toast.error(err?.message || 'सपोर्ट टिकेट भेजने में समस्या आई।');
    },
  });

  // Reply Mutation
  const replyMutation = useMutation({
    mutationFn: supportTicketApi.replyTicket,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['supportTicketsList'] });
      toast.success('उत्तर संदेश प्रेषित हो गया!');
      setReplyText('');
      setReplyAttachmentUrl('');
      setShowAttachmentInput(false);
    },
    onError: (err: any) => {
      toast.error(err?.message || 'उत्तर भेजने में विफलता आई।');
    },
  });

  // Status Update Mutation
  const statusMutation = useMutation({
    mutationFn: supportTicketApi.updateStatus,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['supportTicketsList'] });
      toast.success('टिकेट स्थिति अपडेट हो गई!');
    },
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubject.trim() || !newMessage.trim()) {
      toast.error('कृपया विषय और संदेश दर्ज करें');
      return;
    }
    createMutation.mutate({
      subject: newSubject,
      message: newMessage,
      recipientRole: newRecipientRole,
      attachmentUrl: newAttachmentUrl.trim() || undefined,
      priority: newPriority,
    });
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket) return;
    if (!replyText.trim()) {
      toast.error('उत्तर संदेश दर्ज करें');
      return;
    }
    const ticketId = activeTicket.id || activeTicket._id!;
    replyMutation.mutate({
      ticketId,
      message: replyText,
      attachmentUrl: replyAttachmentUrl.trim() || undefined,
    });
  };

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN':
      case 'SUPER_ADMIN':
        return <span className="px-2 py-0.5 bg-rose-100 text-rose-700 text-[10px] font-black rounded border border-rose-200">👑 एडमिन</span>;
      case 'SUB_ADMIN':
      case 'COPY_EDITOR':
        return <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-[10px] font-black rounded border border-purple-200">🛡️ सब-एडमिन</span>;
      default:
        return <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-black rounded border border-blue-200">🎙️ रिपोर्टर</span>;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'RESOLVED':
        return <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 text-[10px] font-black rounded-full border border-emerald-200">✓ निस्तारित (Resolved)</span>;
      case 'IN_PROGRESS':
        return <span className="px-2.5 py-1 bg-amber-100 text-amber-800 text-[10px] font-black rounded-full border border-amber-200">⏳ प्रगति पर (In Progress)</span>;
      default:
        return <span className="px-2.5 py-1 bg-blue-100 text-blue-800 text-[10px] font-black rounded-full border border-blue-200">🟢 खुला (Open)</span>;
    }
  };

  return (
    <div className="space-y-6 font-hindi">
      {/* Top Banner Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 text-white p-6 rounded-3xl shadow-md flex flex-wrap items-center justify-between gap-4 border border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-amber-500/20 rounded-2xl flex items-center justify-center border border-amber-500/40">
            <MessageSquare className="w-6 h-6 text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-white font-baloo">
                सहायता व सहयोग केंद्र (Editorial Support & Ticket System)
              </h1>
              {getRoleBadge(currentRole)}
            </div>
            <p className="text-xs text-slate-300 font-medium mt-0.5">
              {currentRole === 'REPORTER'
                ? 'सब-एडमिन या एडमिन को अपनी समस्या या ख़बर संदर्भ का टिकेट भेजें'
                : currentRole === 'SUB_ADMIN'
                ? 'रिपोर्टर्स के टिकेट का उत्तर दें एवं आवश्यकता पड़ने पर एडमिन से सहयोग मांगें'
                : 'रिपोर्टर्स और सब-एडमिन के सभी सहायता टिकेट्स का सीधे समाधान करें'}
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
            onClick={() => setIsCreateModalOpen(true)}
            className="px-4 py-2.5 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800 text-white rounded-xl text-xs font-black transition flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>नया टिकेट भेजें</span>
          </button>
        </div>
      </div>

      {/* Main Console Split View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden min-h-[600px]">
        {/* Left Column: Tickets List */}
        <div className="lg:col-span-4 border-r border-slate-200 flex flex-col bg-slate-50/50">
          {/* Filters Bar */}
          <div className="p-4 border-b border-slate-200 space-y-3 bg-white">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="विषय या प्रेषक से खोजें..."
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="flex items-center gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold px-2.5 py-1.5 rounded-lg focus:outline-none w-full"
              >
                <option value="ALL">सभी स्थितियां (All Status)</option>
                <option value="OPEN">🟢 खुला (Open)</option>
                <option value="IN_PROGRESS">⏳ प्रगति पर (In Progress)</option>
                <option value="RESOLVED">✓ निस्तारित (Resolved)</option>
              </select>

              {currentRole === 'SUB_ADMIN' && (
                <select
                  value={filterRecipientRole}
                  onChange={(e) => setFilterRecipientRole(e.target.value)}
                  className="bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold px-2.5 py-1.5 rounded-lg focus:outline-none w-full"
                >
                  <option value="ALL">सब टिकेट्स (All)</option>
                  <option value="SUB_ADMIN">📥 रिपोर्टर्स से प्राप्त</option>
                  <option value="ADMIN">📤 एडमिन को प्रेषित</option>
                </select>
              )}
            </div>
          </div>

          {/* List Items */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 no-scrollbar max-h-[500px]">
            {isLoading ? (
              <div className="p-8 text-center text-xs font-bold text-slate-500">सपोर्ट टिकेट्स लोड हो रहे हैं...</div>
            ) : filteredTickets.length === 0 ? (
              <div className="p-8 text-center text-xs font-bold text-slate-400 space-y-2">
                <MessageSquare className="w-8 h-8 text-slate-300 mx-auto" />
                <p>कोई टिकेट उपलब्ध नहीं है</p>
              </div>
            ) : (
              filteredTickets.map((t) => {
                const id = t.id || t._id!;
                const isSelected = activeTicket && (activeTicket.id || activeTicket._id) === id;
                const lastMsg = t.messages?.[t.messages.length - 1];

                return (
                  <div
                    key={id}
                    onClick={() => setSelectedTicketId(id)}
                    className={`p-4 cursor-pointer transition flex flex-col gap-1.5 ${
                      isSelected ? 'bg-amber-50/80 border-l-4 border-red-600' : 'hover:bg-slate-100/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-black text-slate-900 truncate">{t.subject}</span>
                      {getStatusBadge(t.status)}
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-500 font-medium">
                      <span className="flex items-center gap-1">
                        {getRoleBadge(t.senderRole)}
                        <span className="font-bold text-slate-700">{t.senderName}</span>
                      </span>
                      <span>{t.updatedAt ? formatHindiDate(t.updatedAt) : 'हाल ही में'}</span>
                    </div>

                    {lastMsg && (
                      <p className="text-xs text-slate-600 line-clamp-1 font-normal bg-white/60 px-2.5 py-1 rounded border border-slate-200/60 mt-1">
                        💬 <strong className="font-bold">{lastMsg.senderName}:</strong> {lastMsg.message}
                      </p>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Column: Chat Room View */}
        <div className="lg:col-span-8 flex flex-col bg-white">
          {activeTicket ? (
            <>
              {/* Active Ticket Header */}
              <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-4 bg-slate-900 text-white">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-black text-white font-baloo">{activeTicket.subject}</h2>
                    {getStatusBadge(activeTicket.status)}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-300 mt-1 font-medium">
                    <span>प्रारंभकर्ता: <strong className="text-amber-300">{activeTicket.senderName}</strong></span>
                    {getRoleBadge(activeTicket.senderRole)}
                    <span>➔ लक्षित भूमिका: <strong className="text-amber-300">{activeTicket.recipientRole}</strong></span>
                  </div>
                </div>

                {/* Status Toggle Actions */}
                {(currentRole === 'ADMIN' || currentRole === 'SUB_ADMIN') && (
                  <div className="flex items-center gap-2">
                    {activeTicket.status !== 'RESOLVED' && (
                      <button
                        onClick={() =>
                          statusMutation.mutate({
                            ticketId: activeTicket.id || activeTicket._id!,
                            status: 'RESOLVED',
                          })
                        }
                        className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl transition flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>निस्तारित करें (Mark Resolved)</span>
                      </button>
                    )}
                    {activeTicket.status === 'RESOLVED' && (
                      <button
                        onClick={() =>
                          statusMutation.mutate({
                            ticketId: activeTicket.id || activeTicket._id!,
                            status: 'OPEN',
                          })
                        }
                        className="px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-amber-300 text-xs font-black rounded-xl transition"
                      >
                        पुनः खोलें (Re-open)
                      </button>
                    )}
                  </div>
                )}
              </div>

              {/* Messages Conversation Log */}
              <div className="flex-1 p-6 overflow-y-auto space-y-4 max-h-[420px] bg-slate-50/40">
                {activeTicket.messages?.map((msg: SupportMessageItem, idx: number) => {
                  const isMe = msg.senderId === user?.id || msg.senderName === user?.displayName;

                  return (
                    <div key={msg._id || idx} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}>
                      <div className="flex items-center gap-1.5 mb-1 text-[11px] font-bold text-slate-500">
                        {getRoleBadge(msg.senderRole)}
                        <span>{msg.senderName}</span>
                        <span className="text-[10px] text-slate-400 font-normal">
                          {msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString('hi-IN', { hour: '2-digit', minute: '2-digit' }) : ''}
                        </span>
                      </div>

                      <div
                        className={`p-4 rounded-2xl max-w-xl shadow-2xs font-hindi text-xs leading-relaxed ${
                          isMe
                            ? 'bg-slate-900 text-white rounded-tr-none'
                            : 'bg-white border border-slate-200 text-slate-900 rounded-tl-none'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.message}</p>

                        {msg.attachmentUrl && (
                          <div className="mt-3 pt-2 border-t border-slate-700/50">
                            <a
                              href={msg.attachmentUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-amber-300 text-[11px] font-bold px-3 py-1.5 rounded-xl transition border border-slate-700"
                            >
                              <ImageIcon className="w-3.5 h-3.5" />
                              <span>संलग्न छवि/मीडिया देखें (View Attachment)</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                            <img
                              src={msg.attachmentUrl}
                              alt="Attachment Preview"
                              className="mt-2 max-h-48 rounded-xl object-cover border border-slate-200 shadow-2xs"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Reply Box */}
              <div className="p-4 border-t border-slate-200 bg-white">
                <form onSubmit={handleReplySubmit} className="space-y-3">
                  {showAttachmentInput && (
                    <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200">
                      <ImageIcon className="w-4 h-4 text-slate-400 shrink-0" />
                      <input
                        type="url"
                        value={replyAttachmentUrl}
                        onChange={(e) => setReplyAttachmentUrl(e.target.value)}
                        placeholder="संलग्न चित्र/मीडिया का URL दर्ज करें (Image URL)..."
                        className="bg-transparent text-xs font-bold text-slate-800 w-full focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowAttachmentInput(false)}
                        className="p-1 text-slate-400 hover:text-rose-600"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setShowAttachmentInput(!showAttachmentInput)}
                      className={`p-2.5 rounded-xl border transition ${
                        showAttachmentInput || replyAttachmentUrl
                          ? 'bg-amber-100 text-amber-800 border-amber-300'
                          : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border-slate-200'
                      }`}
                      title="चित्र या फाइल अटैच करें"
                    >
                      <ImageIcon className="w-4 h-4" />
                    </button>

                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="उत्तर संदेश टाइप करें..."
                      className="flex-1 bg-slate-50 border border-slate-200 text-slate-900 text-xs font-bold px-4 py-3 rounded-2xl focus:outline-none focus:border-slate-800"
                    />

                    <button
                      type="submit"
                      disabled={replyMutation.isPending}
                      className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs rounded-2xl transition flex items-center gap-2 shadow-sm disabled:opacity-50"
                    >
                      <Send className="w-4 h-4 text-amber-400" />
                      <span>भेजें</span>
                    </button>
                  </div>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-12 text-slate-400 space-y-3">
              <MessageSquare className="w-12 h-12 text-slate-300" />
              <h3 className="text-base font-black text-slate-700">टिकेट चुनें</h3>
              <p className="text-xs text-slate-400 font-medium text-center">
                बाईं सूची से किसी टिकेट पर क्लिक करें या नया टिकेट भेजें।
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Create Ticket Modal */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900 font-baloo flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-red-600" />
                <span>नया सहायता टिकेट (New Support Ticket)</span>
              </h3>
              <button
                onClick={() => setIsCreateModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">लक्ष्य अधिकारी (Target Recipient)</label>
                <select
                  value={newRecipientRole}
                  onChange={(e) => setNewRecipientRole(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs font-bold px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-slate-800"
                >
                  {currentRole === 'REPORTER' && (
                    <>
                      <option value="SUB_ADMIN">🛡️ सब-एडमिन / कॉपी-संपादक (SubAdmin)</option>
                      <option value="ADMIN">👑 मुख्य एडमिन (Admin)</option>
                    </>
                  )}
                  {currentRole === 'SUB_ADMIN' && (
                    <>
                      <option value="ADMIN">👑 मुख्य एडमिन (Admin)</option>
                      <option value="REPORTER">🎙️ रिपोर्टर (Reporter Query)</option>
                    </>
                  )}
                  {currentRole === 'ADMIN' && (
                    <>
                      <option value="SUB_ADMIN">🛡️ सब-एडमिन (SubAdmin)</option>
                      <option value="REPORTER">🎙️ रिपोर्टर (Reporter)</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">टिकेट का विषय (Subject)</label>
                <input
                  type="text"
                  required
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="उदा. खबर अप्रूवल में समस्या या फोटो चेंज संदर्भ..."
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs font-bold px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-slate-800"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">विस्तृत विवरण (Message)</label>
                <textarea
                  required
                  rows={4}
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="अपनी समस्या या संदेश विस्तार से लिखें..."
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs font-bold px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-slate-800"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">संलग्न फोटो/मीडिया URL (Attachment Image URL - Optional)</label>
                <input
                  type="url"
                  value={newAttachmentUrl}
                  onChange={(e) => setNewAttachmentUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs font-bold px-3.5 py-2.5 rounded-xl focus:outline-none focus:border-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition"
                >
                  रद्द करें
                </button>

                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-5 py-2.5 bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-700 hover:to-rose-800 text-white text-xs font-black rounded-xl transition shadow-md disabled:opacity-50 flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>टिकेट भेजें</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
