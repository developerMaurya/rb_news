import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { liveBlogApi } from '../../api/liveBlog.api';
import { adminApi } from '../../api/admin.api';
import { LiveBlog } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { Radio, Plus, Play, Square, MessageSquarePlus, Trash2, X } from 'lucide-react';
import { PermissionGuard } from '../../components/common/PermissionGuard';
import { SystemPermissions } from '../../types';

export const AdminLiveBlogsPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [isBlogModalOpen, setIsBlogModalOpen] = useState(false);
  const [isPostModalOpen, setIsPostModalOpen] = useState(false);
  const [selectedLiveBlog, setSelectedLiveBlog] = useState<LiveBlog | null>(null);

  // Live Blog Form fields
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  // Timeline Post Form fields
  const [postTitle, setPostTitle] = useState('');
  const [postContent, setPostContent] = useState('');
  const [isPinned, setIsPinned] = useState(false);

  const { data: liveBlogsResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['adminLiveBlogsList'],
    queryFn: () => liveBlogApi.getLiveBlogs(),
    staleTime: 1000 * 30,
  });

  const invalidateLiveBlogs = () => {
    queryClient.invalidateQueries({ queryKey: ['adminLiveBlogsList'] });
  };

  const createBlogMutation = useMutation({
    mutationFn: (payload: any) => adminApi.createLiveBlog(payload),
    onSuccess: () => {
      invalidateLiveBlogs();
      toast.success('नया लाइव ब्लॉग बन गया!');
      setIsBlogModalOpen(false);
      setTitle('');
      setDescription('');
    },
  });

  const startBlogMutation = useMutation({
    mutationFn: (id: string) => adminApi.startLiveBlog(id),
    onSuccess: () => {
      invalidateLiveBlogs();
      toast.success('लाइव कवरेज चालू हो गया!');
    },
  });

  const endBlogMutation = useMutation({
    mutationFn: (id: string) => adminApi.endLiveBlog(id),
    onSuccess: () => {
      invalidateLiveBlogs();
      toast.success('लाइव कवरेज समाप्त किया गया!');
    },
  });

  const createPostMutation = useMutation({
    mutationFn: (payload: any) => adminApi.createLiveBlogPost(payload),
    onSuccess: () => {
      invalidateLiveBlogs();
      toast.success('टाइमलाइन पोस्ट जोड़ दिया गया!');
      setIsPostModalOpen(false);
      setPostTitle('');
      setPostContent('');
      setIsPinned(false);
    },
  });

  const deleteBlogMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteLiveBlog(id),
    onSuccess: () => {
      invalidateLiveBlogs();
      toast.success('लाइव ब्लॉग हटा दिया गया');
    },
  });

  if (isLoading) return <PageLoader message="लाइव ब्लॉग लोड हो रहे हैं..." />;
  if (isError) return <ErrorState title="लाइव ब्लॉग लोड नहीं हो सके" onRetry={refetch} />;

  const liveBlogs = liveBlogsResponse?.data || [];

  const handleOpenAddPost = (lb: LiveBlog) => {
    setSelectedLiveBlog(lb);
    setIsPostModalOpen(true);
  };

  return (
    <div className="space-y-6 font-hindi">
      <SEOHead title="लाइव ब्लॉग प्रबंधन - Jan Samvad Admin" />

      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <Radio className="w-7 h-7 text-red-600" />
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">लाइव ब्लॉग कवरेज (Live Blogs)</h1>
            <p className="text-xs text-slate-500 font-medium">लाइव कवरेज एवं रियल-टाइम टाइमलाइन अपडेट्स</p>
          </div>
        </div>

        <PermissionGuard permission={SystemPermissions.NEWS_CREATE}>
          <Button variant="primary" size="md" onClick={() => setIsBlogModalOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
            नया लाइव ब्लॉग
          </Button>
        </PermissionGuard>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {liveBlogs.map((blog) => {
          const id = blog.id || blog._id!;
          const isLive = blog.status === 'LIVE';

          return (
            <div key={id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs space-y-4 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase ${
                    isLive ? 'bg-red-600 text-white animate-pulse' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {isLive ? '• LIVE' : blog.status}
                  </span>
                </div>

                <h3 className="text-lg font-black text-slate-900 leading-snug">{blog.title}</h3>
                {blog.description && <p className="text-xs text-slate-600 font-medium line-clamp-2">{blog.description}</p>}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <div className="flex items-center gap-1">
                  {!isLive ? (
                    <PermissionGuard permission={SystemPermissions.NEWS_PUBLISH}>
                      <button
                        onClick={() => startBlogMutation.mutate(id)}
                        className="inline-flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-emerald-700 transition"
                      >
                        <Play className="w-3.5 h-3.5" /> लाइव करें
                      </button>
                    </PermissionGuard>
                  ) : (
                    <PermissionGuard permission={SystemPermissions.NEWS_PUBLISH}>
                      <button
                        onClick={() => endBlogMutation.mutate(id)}
                        className="inline-flex items-center gap-1 bg-slate-800 text-white text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-slate-900 transition"
                      >
                        <Square className="w-3.5 h-3.5" /> समाप्त करें
                      </button>
                    </PermissionGuard>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <PermissionGuard permission={SystemPermissions.NEWS_CREATE}>
                    <button
                      onClick={() => handleOpenAddPost(blog)}
                      className="inline-flex items-center gap-1 bg-red-50 text-red-600 hover:bg-red-100 text-xs font-bold px-3 py-1.5 rounded-lg transition"
                    >
                      <MessageSquarePlus className="w-3.5 h-3.5" /> पोस्ट जोड़ें
                    </button>
                  </PermissionGuard>

                  <PermissionGuard permission={SystemPermissions.NEWS_DELETE}>
                    <button
                      onClick={() => deleteBlogMutation.mutate(id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </PermissionGuard>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Live Blog Modal */}
      {isBlogModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900">नया लाइव ब्लॉग बनाएं</h3>
              <button onClick={() => setIsBlogModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createBlogMutation.mutate({ title, description });
              }}
              className="space-y-4"
            >
              <Input
                label="लाइव कवरेज शीर्षक"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="उदा. विधानसभा सत्र लाइव अपडेट्स..."
                required
              />

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">विवरण</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button variant="outline" size="sm" type="button" onClick={() => setIsBlogModalOpen(false)}>
                  रद्द करें
                </Button>
                <Button variant="primary" size="sm" isLoading={createBlogMutation.isPending}>
                  सहेजें
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Timeline Post Modal */}
      {isPostModalOpen && selectedLiveBlog && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900">टाइमलाइन अपडेट जोड़ें</h3>
              <button onClick={() => setIsPostModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createPostMutation.mutate({
                  liveBlogId: selectedLiveBlog.id || selectedLiveBlog._id,
                  title: postTitle,
                  content: postContent,
                  isPinned,
                });
              }}
              className="space-y-4"
            >
              <Input
                label="अपडेट का शीर्षक"
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="अपडेट की मुख्य बात..."
                required
              />

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">विस्तृत जानकारी</label>
                <textarea
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  rows={4}
                  className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
                  required
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="w-4 h-4 text-red-600 rounded-md"
                />
                ऊपर पिन करें (Pin to Top)
              </label>

              <div className="flex items-center justify-end gap-2 pt-2">
                <Button variant="outline" size="sm" type="button" onClick={() => setIsPostModalOpen(false)}>
                  रद्द करें
                </Button>
                <Button variant="primary" size="sm" isLoading={createPostMutation.isPending}>
                  पोस्ट जोड़ें
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
