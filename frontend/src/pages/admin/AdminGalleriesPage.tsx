import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { galleryApi } from '../../api/gallery.api';
import { adminApi } from '../../api/admin.api';
import { GalleryItem } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { formatHindiDate } from '../../utils/dateFormatter';
import { Images, Plus, Trash2, X } from 'lucide-react';
import { PermissionGuard } from '../../components/common/PermissionGuard';
import { SystemPermissions } from '../../types';

export const AdminGalleriesPage: React.FC = () => {
  const queryClient = useQueryClient();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [coverImage, setCoverImage] = useState('');

  const { data: galleryResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['adminGalleriesList'],
    queryFn: () => galleryApi.getGalleries({ limit: 20 }),
    staleTime: 1000 * 60 * 2,
  });

  const invalidateGalleries = () => {
    queryClient.invalidateQueries({ queryKey: ['adminGalleriesList'] });
  };

  const createMutation = useMutation({
    mutationFn: (payload: any) => adminApi.createGallery(payload),
    onSuccess: () => {
      invalidateGalleries();
      toast.success('फोटो एल्बम बना दिया गया!');
      setIsModalOpen(false);
      setTitle('');
      setDescription('');
      setCoverImage('');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteGallery(id),
    onSuccess: () => {
      invalidateGalleries();
      toast.success('फोटो एल्बम हटा दिया गया!');
    },
  });

  if (isLoading) return <PageLoader message="गैलरी लोड हो रही है..." />;
  if (isError) return <ErrorState title="गैलरी लोड नहीं हो सकी" onRetry={refetch} />;

  const galleries = galleryResponse?.data || [];

  return (
    <div className="space-y-6 font-hindi">
      <SEOHead title="फोटो गैलरी प्रबंधन - Jan Samvad Admin" />

      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-3">
          <Images className="w-7 h-7 text-pink-600" />
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900">फोटो गैलरी (Photo Galleries)</h1>
            <p className="text-xs text-slate-500 font-medium">फोटो एल्बम का प्रबंधन</p>
          </div>
        </div>

        <PermissionGuard permission={SystemPermissions.GALLERIES_CREATE}>
          <Button variant="primary" size="md" onClick={() => setIsModalOpen(true)} leftIcon={<Plus className="w-4 h-4" />}>
            नया फोटो एल्बम
          </Button>
        </PermissionGuard>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {galleries.map((g: GalleryItem) => {
          const id = g.id || g._id!;
          return (
            <div key={id} className="bg-white rounded-2xl border border-slate-200 shadow-2xs overflow-hidden flex flex-col justify-between p-4 space-y-3">
              <div>
                <h3 className="text-base font-black text-slate-900 leading-snug line-clamp-2">{g.title}</h3>
                <span className="text-[11px] text-slate-400 font-medium block mt-1">{formatHindiDate(g.publishedAt)}</span>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-xs font-bold text-slate-500">{g.images?.length || 0} तस्वीरें</span>
                <PermissionGuard permission={SystemPermissions.GALLERIES_DELETE}>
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
              <h3 className="text-lg font-black text-slate-900">नया फोटो एल्बम</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                createMutation.mutate({ title, description, coverImage: coverImage || undefined });
              }}
              className="space-y-4"
            >
              <Input label="एल्बम का शीर्षक" value={title} onChange={(e) => setTitle(e.target.value)} required />
              <Input label="कवर इमेज URL" value={coverImage} onChange={(e) => setCoverImage(e.target.value)} />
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
