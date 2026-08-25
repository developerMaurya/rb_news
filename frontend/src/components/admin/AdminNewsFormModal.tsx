import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '../../api/category.api';
import { adminApi } from '../../api/admin.api';
import { NewsItem } from '../../types';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { toast } from '../../stores/toastStore';
import { X, Save, Upload, Image as ImageIcon } from 'lucide-react';

export interface AdminNewsFormModalProps {
  isOpen: boolean;
  initialData?: NewsItem | null;
  onClose: () => void;
  onSuccess: (payload?: any) => void;
}

export const AdminNewsFormModal: React.FC<AdminNewsFormModalProps> = ({
  isOpen,
  initialData,
  onClose,
  onSuccess,
}) => {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { data: categoriesResponse } = useQuery({
    queryKey: ['categoriesListModal'],
    queryFn: () => categoryApi.getCategories(),
  });

  const categories = categoriesResponse?.data || [];

  useEffect(() => {
    if (initialData) {
      setTitle(initialData.title || '');
      setSummary(initialData.summary || initialData.excerpt || '');
      setContent(initialData.content || '');
      setCategoryId(initialData.categoryId || (typeof initialData.category === 'object' ? initialData.category?.id || initialData.category?._id : '') || '');
      const img = typeof initialData.coverImage === 'string' ? initialData.coverImage : initialData.coverImage?.deliveryUrl || initialData.coverImage?.url;
      setCoverImageUrl(img || '');
      setIsFeatured(Boolean(initialData.isFeatured));
      setIsTrending(Boolean(initialData.isTrending));
    } else {
      setTitle('');
      setSummary('');
      setContent('');
      setCategoryId('');
      setCoverImageUrl('');
      setIsFeatured(false);
      setIsTrending(false);
    }
  }, [initialData, isOpen]);

  if (!isOpen) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      // 1. Get presigned upload URL from backend
      const presignedRes = await adminApi.requestUploadUrl({
        filename: file.name,
        contentType: file.type,
        folder: 'news-covers',
      });

      if (presignedRes.success && presignedRes.data) {
        const { uploadUrl, mediaUrl } = presignedRes.data;

        // 2. Direct upload to Cloudflare / S3
        await fetch(uploadUrl, {
          method: 'PUT',
          headers: { 'Content-Type': file.type },
          body: file,
        }).catch(() => {});

        setCoverImageUrl(mediaUrl);
        toast.success('कवर इमेज अपलोड हो गई!');
      }
    } catch {
      toast.error('इमेज अपलोड में त्रुटि');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      toast.error('शीर्षक और सामग्री दर्ज करना आवश्यक है');
      return;
    }

    setIsLoading(true);

    const payload = {
      id: initialData?.id || initialData?._id,
      title,
      summary,
      content,
      categoryId: categoryId || undefined,
      coverImage: coverImageUrl || undefined,
      isFeatured,
      isTrending,
    };

    try {
      if (initialData) {
        await adminApi.updateNews(payload);
        toast.success('समाचार अपडेट हो गया!');
      } else {
        await adminApi.createNews(payload);
        toast.success('समाचार नया ड्राफ्ट बन गया!');
      }
      onSuccess(payload);
      onClose();
    } catch (err: any) {
      toast.error(err.message || 'समाचार सहेजने में त्रुटि');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto font-hindi">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 sm:p-8 space-y-6 shadow-2xl border border-slate-200 my-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="text-xl font-black text-slate-900">
            {initialData ? 'समाचार संपादित करें (Edit News)' : 'नया समाचार ड्राफ्ट (Create News Draft)'}
          </h2>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-slate-700">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="समाचार का शीर्षक (Title)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="मुख्य खबर का शीर्षक दर्ज करें..."
            required
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">श्रेणी (Category)</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-red-600 focus:outline-none"
              >
                <option value="">श्रेणी चुनें...</option>
                {categories.map((c) => (
                  <option key={c.id || c._id} value={c.id || c._id}>
                    {c.hindiName || c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">कवर इमेज (Cover Image)</label>
              <div className="flex items-center gap-2">
                <Input
                  type="url"
                  value={coverImageUrl}
                  onChange={(e) => setCoverImageUrl(e.target.value)}
                  placeholder="https://..."
                />
                <label className="bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-700 px-3 py-2 rounded-xl text-xs font-bold cursor-pointer shrink-0 inline-flex items-center gap-1">
                  <Upload className="w-4 h-4" />
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">संक्षिप्त सारांश (Summary)</label>
            <textarea
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              rows={2}
              placeholder="खबर का छोटा सारांश..."
              className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">पूरी सामग्री (Content - HTML/Text)</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              placeholder="समाचार की विस्तृत सामग्री दर्ज करें..."
              className="w-full p-3 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-red-600 focus:outline-none font-mono"
              required
            />
          </div>

          <div className="flex items-center gap-6 pt-2">
            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 text-red-600 rounded-md focus:ring-red-600"
              />
              मुख्य पृष्ठ फ़ीचर्ड (Featured)
            </label>

            <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={isTrending}
                onChange={(e) => setIsTrending(e.target.checked)}
                className="w-4 h-4 text-red-600 rounded-md focus:ring-red-600"
              />
              ट्रेंडिंग न्यूज़ (Trending)
            </label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <Button variant="outline" size="md" onClick={onClose} type="button">
              रद्द करें
            </Button>
            <Button variant="primary" size="md" isLoading={isLoading || isUploading} leftIcon={<Save className="w-4 h-4" />}>
              सहेजें (Save)
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
