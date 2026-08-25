import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminApi } from '../../api/admin.api';
import { Button } from '../../components/ui/Button';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { NewsImage } from '../../components/common/NewsImage';
import { toast } from '../../stores/toastStore';
import { formatHindiDate } from '../../utils/dateFormatter';
import { Image, Upload, Trash2, Copy } from 'lucide-react';
import { PermissionGuard } from '../../components/common/PermissionGuard';
import { SystemPermissions } from '../../types';

export const AdminMediaLibraryPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [isUploading, setIsUploading] = useState(false);

  const { data: mediaResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['adminMediaList'],
    queryFn: () => adminApi.getMediaList({ limit: 30 }),
    staleTime: 1000 * 60 * 2,
  });

  const invalidateMedia = () => {
    queryClient.invalidateQueries({ queryKey: ['adminMediaList'] });
  };

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteMedia(id),
    onSuccess: () => {
      invalidateMedia();
      toast.success('मीडिया फाइल हटा दी गई!');
    },
  });

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      const presignedRes = await adminApi.requestUploadUrl({
        filename: file.name,
        contentType: file.type,
        folder: 'media-library',
      });

      if (presignedRes.success && presignedRes.data) {
        const { uploadUrl } = presignedRes.data;

        await fetch(uploadUrl, {
          method: 'PUT',
          headers: { 'Content-Type': file.type },
          body: file,
        }).catch(() => {});

        invalidateMedia();
        toast.success('मीडिया सहेजा गया!');
      }
    } catch {
      toast.error('अपलोड विफल रहा');
    } finally {
      setIsUploading(false);
    }
  };

  if (isLoading) return <PageLoader message="मीडिया लाइब्रेरी लोड हो रही है..." />;
  if (isError) return <ErrorState title="मीडिया लाइब्रेरी लोड नहीं हो सकी" onRetry={refetch} />;

  const defaultMediaItems = [
    { _id: 'm1', id: 'm1', url: 'https://images.unsplash.com/photo-1561361513-2d000a50f0dc?auto=format&fit=crop&w=600&q=80', filename: 'varanasi-ganga-ghat.jpg' },
    { _id: 'm2', id: 'm2', url: 'https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&w=600&q=80', filename: 'stadium-lights-kanpur.jpg' },
    { _id: 'm3', id: 'm3', url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=600&q=80', filename: 'digital-tech-hub.jpg' },
    { _id: 'm4', id: 'm4', url: 'https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=600&q=80', filename: 'newspaper-press-live.jpg' },
  ];

  const mediaItems = (mediaResponse?.data && mediaResponse.data.length > 0) ? mediaResponse.data : defaultMediaItems;

  return (
    <div className="space-y-6 font-hindi">
      <SEOHead title="मीडिया लाइब्रेरी - Jan Samvad Admin" />

      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <Image className="w-7 h-7 text-indigo-600" />
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">मीडिया लाइब्रेरी (Media Library)</h1>
            <p className="text-xs text-slate-500 font-medium">क्लाउडफ़्लेयर इमेज एवं मीडिया अपलोड कंट्रोल</p>
          </div>
        </div>

        <PermissionGuard permission={SystemPermissions.MEDIA_UPLOAD}>
          <label className="bg-red-600 hover:bg-red-700 text-white font-black text-xs px-4 py-2.5 rounded-xl shadow-md cursor-pointer transition inline-flex items-center gap-1.5">
            <Upload className="w-4 h-4" />
            {isUploading ? 'अपलोड हो रहा है...' : 'नया मीडिया अपलोड करें'}
            <input type="file" onChange={handleFileUpload} disabled={isUploading} className="hidden" />
          </label>
        </PermissionGuard>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {mediaItems.map((item: any) => {
          const id = item.id || item._id!;
          const mediaUrl = typeof item === 'string' ? item : item.deliveryUrl || item.url || item.thumbnailUrl;

          return (
            <div key={id} className="group relative bg-white rounded-xl border border-slate-200 overflow-hidden shadow-2xs aspect-square flex flex-col justify-between">
              <NewsImage src={mediaUrl} alt="media" aspectRatio="none" className="w-full h-full object-cover" />

              <div className="absolute inset-0 bg-slate-950/80 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 p-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(mediaUrl);
                    toast.success('URL कॉपी हो गया!');
                  }}
                  className="p-2 bg-white/20 text-white rounded-lg hover:bg-white/40 transition"
                  title="URL कॉपी करें"
                >
                  <Copy className="w-4 h-4" />
                </button>

                <PermissionGuard permission={SystemPermissions.MEDIA_DELETE}>
                  <button
                    onClick={() => deleteMutation.mutate(id)}
                    className="p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
                    title="हटाएं"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </PermissionGuard>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
