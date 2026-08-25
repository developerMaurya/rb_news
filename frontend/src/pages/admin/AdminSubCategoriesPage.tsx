import React, { useState, useEffect, useMemo } from 'react';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import {
  Folder,
  Plus,
  Trash2,
  X,
  Edit3,
  Search,
  Tag,
} from 'lucide-react';

const STORAGE_KEY = 'jan_samvad_subcategories_db';

export const AdminSubCategoriesPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');

  // Modal States
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [hindiName, setHindiName] = useState('');
  const [slug, setSlug] = useState('');

  const [editingSubCategory, setEditingSubCategory] = useState<any | null>(null);
  const [editName, setEditName] = useState('');
  const [editHindiName, setEditHindiName] = useState('');
  const [editSlug, setEditSlug] = useState('');

  const [deletingSubCategory, setDeletingSubCategory] = useState<any | null>(null);

  // Standalone Master SubCategories List
  const defaultSubCategories = [
    { _id: 'sub_varanasi', id: 'sub_varanasi', name: 'Varanasi', hindiName: 'वाराणसी', slug: 'varanasi' },
    { _id: 'sub_lucknow', id: 'sub_lucknow', name: 'Lucknow', hindiName: 'लखनऊ', slug: 'lucknow' },
    { _id: 'sub_prayagraj', id: 'sub_prayagraj', name: 'Prayagraj', hindiName: 'प्रयागराज', slug: 'prayagraj' },
    { _id: 'sub_ayodhya', id: 'sub_ayodhya', name: 'Ayodhya', hindiName: 'अयोध्या', slug: 'ayodhya' },
    { _id: 'sub_kanpur', id: 'sub_kanpur', name: 'Kanpur', hindiName: 'कानपुर', slug: 'kanpur' },
    { _id: 'sub_cricket', id: 'sub_cricket', name: 'Cricket', hindiName: 'क्रिकेट', slug: 'cricket' },
    { _id: 'sub_share', id: 'sub_share', name: 'Share Market', hindiName: 'शेयर बाजार', slug: 'share-market' },
    { _id: 'sub_bollywood', id: 'sub_bollywood', name: 'Bollywood', hindiName: 'बॉलीवुड', slug: 'bollywood' },
    { _id: 'sub_smartphone', id: 'sub_smartphone', name: 'Smartphone', hindiName: 'स्मार्टफोन', slug: 'smartphone' },
    { _id: 'sub_assembly', id: 'sub_assembly', name: 'Assembly Elections', hindiName: 'विधानसभा चुनाव', slug: 'assembly' },
  ];

  const [subCategoriesList, setSubCategoriesList] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return defaultSubCategories;
  });

  // Save to LocalStorage whenever subCategoriesList updates
  const saveAndBroadcast = (updatedList: any[]) => {
    setSubCategoriesList(updatedList);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
      window.dispatchEvent(new Event('jan_samvad_subcategories_updated'));
    } catch (e) {
      console.error(e);
    }
  };

  // Filtered SubCategories
  const filteredSubCategories = useMemo(() => {
    return subCategoriesList.filter((item: any) => {
      if (searchTerm) {
        const term = searchTerm.toLowerCase();
        const matchHindi = (item.hindiName || '').toLowerCase().includes(term);
        const matchEnglish = (item.name || '').toLowerCase().includes(term);
        const matchSlug = (item.slug || '').toLowerCase().includes(term);
        if (!matchHindi && !matchEnglish && !matchSlug) return false;
      }
      return true;
    });
  }, [subCategoriesList, searchTerm]);

  // Create SubCategory
  const handleCreateSubCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem = {
      _id: `sub_${Date.now()}`,
      id: `sub_${Date.now()}`,
      name,
      hindiName: hindiName || name,
      slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
    };
    const updated = [newItem, ...subCategoriesList];
    saveAndBroadcast(updated);
    toast.success(`नई उप-श्रेणी "${hindiName || name}" सफलतापूर्वक बनाई गई व सहेजी गई!`);
    setIsCreateModalOpen(false);
    setName('');
    setHindiName('');
    setSlug('');
  };

  // Edit SubCategory
  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubCategory) return;
    const updated = subCategoriesList.map((item) =>
      item._id === editingSubCategory._id
        ? { ...item, name: editName, hindiName: editHindiName, slug: editSlug }
        : item
    );
    saveAndBroadcast(updated);
    toast.success('उप-श्रेणी में संशोधन सहेजे गए!');
    setEditingSubCategory(null);
  };

  // Delete SubCategory
  const handleDeleteSubCategory = () => {
    if (!deletingSubCategory) return;
    const updated = subCategoriesList.filter((item) => item._id !== deletingSubCategory._id);
    saveAndBroadcast(updated);
    toast.error('उप-श्रेणी हटा दी गई!');
    setDeletingSubCategory(null);
  };

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title="उप-श्रेणियां मास्‍टर प्रबंधन (SubCategory Master CRUD) - Jan Samvad Admin" />

      {/* Header Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 text-white p-6 sm:p-8 rounded-3xl shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-black text-red-400 uppercase tracking-widest mb-1">
            <Folder className="w-4 h-4" />
            उप-श्रेणी मास्‍टर प्रबंधन (SubCategory Master CRUD)
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white font-baloo">
            उप-श्रेणियां मास्‍टर सूची (SubCategories Master Dictionary)
          </h1>
          <p className="text-xs text-slate-300 font-medium mt-1">
            मास्टर उप-श्रेणियां बनाएं, नाम बदलें एवं डिलीट करें। (इन्हें मुख्य श्रेणी पृष्ठ से चुना जा सकता है)
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-black text-xs px-5 py-3 rounded-2xl shadow-md transition"
        >
          <Plus className="w-4 h-4" />
          <span>+ नई उप-श्रेणी जोड़ें (Add SubCategory)</span>
        </button>
      </div>

      {/* Main Console */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="उप-श्रेणी नाम से खोजें..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-red-500 transition"
          />
        </div>

        {/* SubCategories Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-100">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-900 text-white font-black uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3.5">उप-श्रेणी (Hindi Name)</th>
                <th className="p-3.5">अंग्रेजी नाम (Name)</th>
                <th className="p-3.5">URL Slug</th>
                <th className="p-3.5 text-right">कार्रवाई (Actions)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredSubCategories.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-slate-400 font-bold">
                    कोई उप-श्रेणी नहीं मिली।
                  </td>
                </tr>
              ) : (
                filteredSubCategories.map((sub: any) => (
                  <tr key={sub._id} className="hover:bg-slate-50/80 transition">
                    <td className="p-3.5 font-bold text-slate-900 font-baloo text-sm flex items-center gap-2">
                      <Tag className="w-4 h-4 text-red-500" />
                      <span>{sub.hindiName || sub.name}</span>
                    </td>
                    <td className="p-3.5 text-slate-600 font-semibold">{sub.name}</td>
                    <td className="p-3.5 text-slate-500 font-mono text-[11px]">{sub.slug}</td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => {
                            setEditingSubCategory(sub);
                            setEditHindiName(sub.hindiName || sub.name);
                            setEditName(sub.name);
                            setEditSlug(sub.slug);
                          }}
                          className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition"
                          title="संशोधित करें"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setDeletingSubCategory(sub)}
                          className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                          title="हटाएं"
                        >
                          <Trash2 className="w-4 h-4 text-rose-500" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* CREATE SUBCATEGORY MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 font-hindi">
            <div className="p-5 bg-gradient-to-r from-slate-900 to-red-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Plus className="w-5 h-5 text-red-400" />
                <h3 className="text-base font-black font-baloo">नई उप-श्रेणी बनाएं (Add SubCategory)</h3>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="p-1.5 text-slate-300 hover:text-white rounded-xl">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubCategory} className="p-6 space-y-4 text-xs font-bold">
              <div>
                <label className="block text-slate-700 font-extrabold mb-1">उप-श्रेणी नाम (Hindi) *</label>
                <input
                  type="text"
                  required
                  value={hindiName}
                  onChange={(e) => setHindiName(e.target.value)}
                  placeholder="जैसे: वाराणसी"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">SubCategory Name (English) *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="जैसे: Varanasi"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">URL Slug</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="varanasi"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-red-600 text-white font-black rounded-xl hover:bg-red-500 shadow-md"
                >
                  सहेजें (Save)
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT SUBCATEGORY MODAL */}
      {editingSubCategory && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200 font-hindi">
            <div className="p-5 bg-gradient-to-r from-slate-900 to-red-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-red-400" />
                <h3 className="text-base font-black font-baloo">उप-श्रेणी संशोधित करें (Edit SubCategory)</h3>
              </div>
              <button onClick={() => setEditingSubCategory(null)} className="p-1.5 text-slate-300 hover:text-white rounded-xl">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-6 space-y-4 text-xs font-bold">
              <div>
                <label className="block text-slate-700 font-extrabold mb-1">उप-श्रेणी नाम (Hindi)</label>
                <input
                  type="text"
                  required
                  value={editHindiName}
                  onChange={(e) => setEditHindiName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">SubCategory Name (English)</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">URL Slug</label>
                <input
                  type="text"
                  value={editSlug}
                  onChange={(e) => setEditSlug(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingSubCategory(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 bg-red-600 text-white font-black rounded-xl hover:bg-red-500 shadow-md"
                >
                  बदलाव सहेजें
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deletingSubCategory && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 font-hindi">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="p-4 bg-rose-600 text-white flex items-center justify-between">
              <h3 className="text-sm font-black font-baloo">उप-श्रेणी हटाने की पुष्टि</h3>
              <button onClick={() => setDeletingSubCategory(null)} className="p-1 text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs font-bold text-slate-800">
              <p>
                क्या आप वाकई उप-श्रेणी <strong>"{deletingSubCategory.hindiName || deletingSubCategory.name}"</strong> को हटाना चाहते हैं?
              </p>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingSubCategory(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl"
                >
                  रद्द करें
                </button>
                <button
                  type="button"
                  onClick={handleDeleteSubCategory}
                  className="px-5 py-2 bg-rose-600 text-white font-black rounded-xl hover:bg-rose-500 shadow-md"
                >
                  हाँ, बनाएं
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
