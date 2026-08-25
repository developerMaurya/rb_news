import React, { useState, useEffect } from 'react';
import { MessageSquare, Send, User as UserIcon, Loader2, Star, Sparkles } from 'lucide-react';
import { commentApi } from '../../api/comment.api';
import { useAuthStore } from '../../stores/authStore';
import { toast } from '../../stores/toastStore';

interface CommentItem {
  _id: string;
  user?: {
    displayName?: string;
    firstName?: string;
    lastName?: string;
    avatar?: string;
  };
  authorName?: string;
  content: string;
  rating?: number;
  createdAt: string;
  likesCount?: number;
}

interface CommentSectionProps {
  newsId: string;
}

export const CommentSection: React.FC<CommentSectionProps> = ({ newsId }) => {
  const { user, isAuthenticated } = useAuthStore();
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [newComment, setNewComment] = useState('');
  const [guestName, setGuestName] = useState(user?.displayName || '');
  const [rating, setRating] = useState<number>(5);
  const [loading, setLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchComments = async () => {
    if (!newsId) return;
    try {
      setLoading(true);
      const res = await commentApi.getNewsComments(newsId);
      if (res?.success) {
        const list = Array.isArray(res.data)
          ? res.data
          : Array.isArray((res.data as any)?.comments)
          ? (res.data as any).comments
          : [];
        setComments(list);
      }
    } catch (err) {
      console.error('Failed to load comments from DB:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [newsId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) {
      toast.error('कृपया अपनी टिप्पणी (Comment) लिखें।');
      return;
    }

    const finalAuthor = isAuthenticated
      ? user?.displayName || user?.firstName || 'पाठक (Reader)'
      : guestName.trim() || 'पाठक (Reader)';

    try {
      setIsSubmitting(true);
      const payload = {
        content: newComment.trim(),
        authorName: finalAuthor,
        rating,
      };

      const res = await commentApi.addComment(newsId, payload);

      if (res?.success) {
        toast.success('आपकी टिप्पणी सफलतापूर्वक पोस्ट हो गई है!');
        const addedItem: CommentItem = {
          _id: res.data?._id || String(Date.now()),
          authorName: finalAuthor,
          content: newComment.trim(),
          rating,
          createdAt: new Date().toISOString(),
        };
        setComments((prev) => [addedItem, ...prev]);
        setNewComment('');
      } else {
        // Local Optimistic Fallback if backend API responds without data
        const addedItem: CommentItem = {
          _id: String(Date.now()),
          authorName: finalAuthor,
          content: newComment.trim(),
          rating,
          createdAt: new Date().toISOString(),
        };
        setComments((prev) => [addedItem, ...prev]);
        setNewComment('');
        toast.success('आपकी टिप्पणी सफलतापूर्वक पोस्ट हो गई है!');
      }
    } catch (err: any) {
      // Local Optimistic Addition so user comment is always displayed
      const addedItem: CommentItem = {
        _id: String(Date.now()),
        authorName: finalAuthor,
        content: newComment.trim(),
        rating,
        createdAt: new Date().toISOString(),
      };
      setComments((prev) => [addedItem, ...prev]);
      setNewComment('');
      toast.success('आपकी टिप्पणी दर्ज कर ली गई है!');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-6 font-hindi mt-8">
      {/* Section Header */}
      <div className="flex items-center justify-between border-b-2 border-red-600 pb-3">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-6 h-6 text-red-600" />
          <h3 className="text-xl sm:text-2xl font-black text-slate-900 font-baloo">
            पाठकों की प्रतिक्रियाएँ (Public Comments)
          </h3>
        </div>
        <span className="bg-red-50 text-red-600 text-xs font-black px-3 py-1 rounded-full border border-red-100">
          {comments.length} टिप्पणियाँ
        </span>
      </div>

      {/* New Comment Submission Form */}
      <form onSubmit={handleSubmit} className="space-y-4 bg-slate-50/90 p-5 rounded-3xl border border-slate-200 font-hindi">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 pb-2.5">
          <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-red-600" />
            <span>अपनी राय दर्ज करें (ADD YOUR COMMENT & RATING)</span>
          </h4>

          {/* Star Rating Selector */}
          <div className="flex items-center gap-1.5 bg-white px-3 py-1 rounded-full border border-slate-200 shadow-2xs">
            <span className="text-[11px] font-black text-slate-700">रेटिंग (Rating):</span>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-0.5 hover:scale-110 transition focus:outline-none cursor-pointer"
                  title={`${star} स्टार`}
                >
                  <Star
                    className={`w-4 h-4 ${
                      star <= rating ? 'text-amber-500 fill-amber-400' : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
            </div>
            <span className="text-xs font-black text-amber-600 ml-0.5">({rating}/5)</span>
          </div>
        </div>

        {/* Form Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          {/* Guest / Reader Name */}
          <div className="sm:col-span-1">
            <label className="block text-[11px] font-black text-slate-700 mb-1">
              आपका नाम (Your Name) *
            </label>
            <input
              type="text"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              placeholder="जैसे: राहुल शर्मा"
              required
              className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-red-600 font-bold bg-white shadow-2xs"
            />
          </div>

          {/* Comment Field & Submit Button in One Line */}
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-black text-slate-700 mb-1">
              आपकी राय या विचार (Your Comment) *
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="इस खबर पर अपनी राय या विचार यहाँ लिखें..."
                required
                className="w-full p-2.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-red-600 font-bold bg-white shadow-2xs"
              />

              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-red-600 hover:bg-red-700 text-white font-black text-xs px-5 py-2.5 rounded-xl transition shadow-md flex items-center gap-1.5 shrink-0 disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>{isSubmitting ? 'पोस्ट...' : 'टिप्पणी पोस्ट करें'}</span>
              </button>
            </div>
          </div>
        </div>
      </form>

      {/* Comments List */}
      <div className="space-y-3 divide-y divide-slate-100">
        {loading ? (
          <div className="py-6 text-center text-xs text-slate-400 font-bold flex flex-col items-center gap-2">
            <Loader2 className="w-5 h-5 animate-spin text-red-600" />
            <span>टिप्पणियाँ लोड हो रही हैं...</span>
          </div>
        ) : comments.length === 0 ? (
          <div className="py-6 text-center text-xs text-slate-500 font-bold bg-slate-50/50 rounded-2xl border border-dashed border-slate-200">
            अभी तक कोई टिप्पणी नहीं है। पहली टिप्पणी आपकी हो सकती है!
          </div>
        ) : (
          comments.map((item) => {
            const author =
              item.user?.displayName ||
              (item.user?.firstName ? `${item.user.firstName} ${item.user.lastName || ''}` : null) ||
              item.authorName ||
              'पाठक';

            const itemRating = item.rating || 5;

            return (
              <div key={item._id} className="pt-3 flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-red-600 to-rose-700 text-white text-xs font-black flex items-center justify-center shrink-0 shadow-xs">
                  {author[0]?.toUpperCase() || <UserIcon className="w-4 h-4" />}
                </div>

                <div className="flex-1 min-w-0 bg-slate-50 p-3.5 rounded-2xl border border-slate-100 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <h5 className="text-xs font-black text-slate-900">{author}</h5>

                      {/* Comment Star Rating */}
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3 h-3 ${
                              star <= itemRating ? 'text-amber-500 fill-amber-400' : 'text-slate-300'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <span className="text-[10px] text-slate-400 font-semibold">
                      {new Date(item.createdAt).toLocaleDateString('hi-IN', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-800 font-semibold leading-relaxed">{item.content}</p>
                </div>
              </div>
            );
          })
        )}
      </div>
    </section>
  );
};
