import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { videoApi } from '../../api/video.api';
import { adminApi } from '../../api/admin.api';
import { VideoItem } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { formatHindiDate } from '../../utils/dateFormatter';
import { Video, Plus, Trash2, X } from 'lucide-react';
import { PermissionGuard } from '../../components/common/PermissionGuard';
import { SystemPermissions } from '../../types';

export const AdminVideosPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [description, setDescription] = useState('');

  const { data: videosResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['adminVideosList'],
    queryFn: () => videoApi.getVideoNewsList({ limit: 20 }),
    staleTime: 1000 * 60 * 2,
  });

  const invalidateVideos = () => {
    queryClient.invalidateQueries({ queryKey: ['adminVideosList'] });
  };

  const createMutation = useMutation({
    mutationFn: (payload: any) => adminApi.createVideo(payload),
    onSuccess: () => {
      invalidateVideos();
      toast.success('वीडियो समाचार जोड़ दिया गया!');
      setIsModalOpen(false);
      setTitle('');
      setVideoUrl('');
      setThumbnailUrl('');
      setDescription('');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteVideo(id),
    onSuccess: () => {
      invalidateVideos();
      toast.success('वीडियो हटा दिया गया!');
    },
  });

  if (isLoading) return <PageLoader message="वीडियो लोड हो रहे हैं..." />;
  if (isError) return <ErrorState title="वीडियो लोड नहीं हो सके" onRetry={refetch} />;

  const videos = videosResponse?.data || [];

  return (
    <div className="space-y-6 font-hindi">
      <SEOHead title="वीडियो प्रबंधन - Jan Samvad Admin" />

      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <Video className="w-7 h-7 text-purple-600" />
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">वीडियो समाचार (Video News)</h1>
            <p className="text-xs text-slate-500 font-medium">वीडियो बुलेटिन का प्रबंधन</p>
          </div>
        </div>

        <PermissionGuard permission={SystemPermissions.VIDEOS_CREATE}>
          <Button variant="primary" size="md" onClick={() => setIsModalOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
            नया वीडियो जोड़ें
          </Button>
        </PermissionGuard>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {videos.map((v: VideoItem) => {
          const id = v.id || v._id!;
          return (
            <div key={id} className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col justify-between p-4 space-y-3">
              <div>
                <h3 className="text-base font-black text-slate-900 leading-snug line-clamp-2">{v.title}</h3>
                <span className="text-[11px] text-slate-400 font-medium block mt-1">{formatHindiDate(v.publishedAt)}</span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <a href={v.videoUrl} target="_blank" rel="noreferrer" className="text-xs font-bold text-red-600 hover:underline">
                  वीडियो चलाएं ↗
                </a>
                <PermissionGuard permission={SystemPermissions.VIDEOS_DELETE}>
                  <button onClick={() => deleteMutation.mutate(id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </PermissionGuard>
              </div>
            </div>
          );
        })}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-black text-slate-900">नया वीडियो समाचार</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate({ title, videoUrl, thumbnail: thumbnailUrl || undefined, description });
              }}
              className="space-y-4"
            >
              <Input label="वीडियो का शीर्षक" value={title} onChange={(e) => setTitle(e.target.value)} required />
              <Input label="वीडियो लिंक (MP4 / YouTube URL)" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} required />
              <Input label="थंबनेल इमेज URL (वैकल्पिक)" value={thumbnailUrl} onChange={(e) => setThumbnailUrl(e.target.value)} />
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
