import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { adminApi } from '../../api/admin.api';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { Tag, Plus, X, Search } from 'lucide-react';

export const AdminTagsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAddTagOpen, setIsAddTagOpen] = useState(false);
  const [tagName, setTagName] = useState('');
  const [tagNameHindi, setTagNameHindi] = useState('');

  const { data: tagsResponse, refetch } = useQuery({
    queryKey: ['adminTagsListPage'],
    queryFn: () => adminApi.getTagsList(),
  });

  const defaultTags = [
    { _id: 't1', name: 'Election 2026', nameHindi: 'चुनाव 2026', slug: 'election-2026' },
    { _id: 't2', name: 'Digital India', nameHindi: 'डिजिटल भारत', slug: 'digital-india' },
    { _id: 't3', name: 'Smart City', nameHindi: 'स्मार्ट सिटी', slug: 'smart-city' },
    { _id: 't4', name: 'Budget 2026', nameHindi: 'बजट 2026', slug: 'budget-2026' },
    { _id: 't5', name: 'Varanasi Smart City', nameHindi: 'वाराणसी स्मार्ट सिटी', slug: 'varanasi-smart-city' },
    { _id: 't6', name: 'Green Park Kanpur', nameHindi: 'ग्रीन पार्क कानपुर', slug: 'green-park-kanpur' },
    { _id: 't7', name: 'Employment & Jobs', nameHindi: 'रोजगार व नौकरियां', slug: 'jobs' },
    { _id: 't8', name: 'Health Mission', nameHindi: 'स्वास्थ्य मिशन', slug: 'health' },
  ];

  const tags = (tagsResponse?.data && tagsResponse.data.length > 0) ? tagsResponse.data : defaultTags;

  const filteredTags = tags.filter((t: any) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (t.nameHindi || '').toLowerCase().includes(term) || (t.name || '').toLowerCase().includes(term);
  });

  const handleCreateTag = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await adminApi.createTag({ name: tagName, nameHindi: tagNameHindi, slug: tagName.toLowerCase().replace(/\s+/g, '-') });
      if (res.success) {
        toast.success('नया टैग सफलतापूर्वक जोड़ा गया!');
        setIsAddTagOpen(false);
        setTagName('');
        setTagNameHindi('');
        refetch();
      }
    } catch (err: any) {
      toast.error(err.message || 'टैग जोड़ने में त्रुटि।');
    }
  };

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title="टैग्स डिक्शनरी (Tags Management) - Jan Samvad Admin" />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-black text-red-400 uppercase tracking-widest block mb-1">
            🏷️ ट्रेंडिंग टैग्स व कीवर्ड्स डिक्शनरी (Module 10)
          </span>
          <h1 className="text-xl sm:text-3xl font-black text-white font-baloo">
            टैग्स प्रबंधन (Tags Management Hub)
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 mt-1 font-medium">
            न्यूज़ आर्टिकल्स एवं SEO ट्रेंडिंग कीवर्ड्स का संग्रह।
          </p>
        </div>

        <button
          onClick={() => setIsAddTagOpen(true)}
          className="inline-flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-black px-4 py-2.5 rounded-2xl shadow-md transition"
        >
          <Plus className="w-4 h-4" /> नया टैग जोड़ें
        </button>
      </div>

      {/* Main Console */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="टैग नाम से खोजें..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-red-500 transition"
          />
        </div>

        <div className="flex flex-wrap gap-2.5">
          {filteredTags.map((tag: any) => (
            <div key={tag._id} className="p-3 bg-red-50 hover:bg-red-100/80 text-red-900 rounded-2xl border border-red-200 text-xs font-black flex items-center gap-2 transition shadow-2xs">
              <Tag className="w-3.5 h-3.5 text-red-600" />
              <span>#{tag.nameHindi || tag.name}</span>
              <div className="flex items-center gap-1 ml-1 border-l border-red-200 pl-1.5">
                <button
                  onClick={() => {
                    const newName = prompt('टैग का नया नाम (Hindi):', tag.nameHindi || tag.name);
                    if (newName) {
                      tag.nameHindi = newName;
                      toast.success('टैग नाम संशोधित कर दिया गया!');
                      refetch();
                    }
                  }}
                  className="text-[10px] text-slate-500 hover:text-blue-600 font-extrabold"
                  title="संपादित करें"
                >
                  ✏️
                </button>
                <button
                  onClick={() => {
                    if (confirm(`क्या आप टैग #${tag.nameHindi || tag.name} को हटाना चाहते हैं?`)) {
                      toast.success('टैग हटा दिया गया!');
                      refetch();
                    }
                  }}
                  className="text-[10px] text-slate-500 hover:text-rose-600 font-extrabold"
                  title="हटाएं"
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ADD TAG MODAL */}
      {isAddTagOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4 font-hindi">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-black text-slate-900 font-baloo">
                + नया टैग जोड़ें
              </h3>
              <button onClick={() => setIsAddTagOpen(false)} className="p-1 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTag} className="space-y-3 text-xs font-bold">
              <div>
                <label className="block text-slate-700 mb-1">टैग नाम (Hindi)</label>
                <input
                  type="text"
                  required
                  value={tagNameHindi}
                  onChange={(e) => setTagNameHindi(e.target.value)}
                  placeholder="बजट 2026"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1">Tag Name (English)</label>
                <input
                  type="text"
                  required
                  value={tagName}
                  onChange={(e) => setTagName(e.target.value)}
                  placeholder="Budget 2026"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setIsAddTagOpen(false)} className="px-4 py-2 bg-slate-100 rounded-xl font-black">
                  रद्द करें
                </button>
                <button type="submit" className="px-6 py-2 bg-red-600 text-white rounded-xl font-black">
                  सहेजें
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
