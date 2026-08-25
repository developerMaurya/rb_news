import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { categoryApi } from '../../api/category.api';
import { adminApi } from '../../api/admin.api';
import { Category } from '../../types';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { toast } from '../../stores/toastStore';
import { 
  FolderTree, 
  Plus, 
  Trash2, 
  X, 
  Edit3, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Tag, 
  AlertTriangle,
  FolderPlus
} from 'lucide-react';
import { PermissionGuard } from '../../components/common/PermissionGuard';
import { SystemPermissions } from '../../types';

export const AdminCategoriesPage: React.FC = () => {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc' | 'name'>('desc');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Create Category Modal State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [hindiName, setHindiName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [subCategoriesInput, setSubCategoriesInput] = useState('');

  // Edit Category Modal State
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editName, setEditName] = useState('');
  const [editHindiName, setEditHindiName] = useState('');
  const [editSlug, setEditSlug] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editSubCategories, setEditSubCategories] = useState<string[]>([]);
  const [newSubCategoryTag, setNewSubCategoryTag] = useState('');

  // Delete Category Confirmation State
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);

  // Fetch Categories List
  const { data: categoriesResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['adminCategoriesList'],
    queryFn: () => categoryApi.getCategories(),
    staleTime: 1000 * 60 * 5,
  });

  const defaultSeedCategories: Category[] = [
    { _id: 'cat_up', id: 'cat_up', name: 'Uttar Pradesh', hindiName: 'उत्तर प्रदेश', slug: 'uttar-pradesh', subCategories: ['वाराणसी', 'लखनऊ', 'प्रयागराज', 'अयोध्या', 'कानपुर'] },
    { _id: 'cat_business', id: 'cat_business', name: 'Business', hindiName: 'बिज़नेस', slug: 'business', subCategories: ['शेयर बाजार', 'बजट 2026', 'बैंकिंग', 'स्टार्टअप'] },
    { _id: 'cat_entertainment', id: 'cat_entertainment', name: 'Entertainment', hindiName: 'मनोरंजन', slug: 'entertainment', subCategories: ['बॉलीवुड', 'ओटीटी', 'सिनेमा'] },
    { _id: 'cat_tech', id: 'cat_tech', name: 'Technology', hindiName: 'तकनीक व शिक्षा', slug: 'technology', subCategories: ['स्मार्टफोन', 'एआई हब', 'डिजिटल मिशन'] },
    { _id: 'cat_sports', id: 'cat_sports', name: 'Sports', hindiName: 'खेल जगत', slug: 'sports', subCategories: ['क्रिकेट', 'ग्रीन पार्क कानपुर', 'ओलंपिक'] },
    { _id: 'cat_politics', id: 'cat_politics', name: 'Politics', hindiName: 'राजनीति', slug: 'politics', subCategories: ['राष्ट्रीय राजनीति', 'राज्य चुनाव', 'संसद', 'विधानसभा'] },
    { _id: 'cat_trending', id: 'cat_trending', name: 'Trending News', hindiName: 'ट्रेंडिंग न्यूज़', slug: 'trending-news', subCategories: ['वायरल वीडियो', 'ट्रेंडिंग हैशटैग'] },
    { _id: 'cat_breaking', id: 'cat_breaking', name: 'Breaking News', hindiName: 'ब्रेकिंग न्यूज़', slug: 'breaking-news', subCategories: ['ताज़ा अलर्ट', 'आपातकालीन संवाद'] },
    { _id: 'cat_top', id: 'cat_top', name: 'Top Headlines', hindiName: 'मुख्य समाचार', slug: 'main-news', subCategories: ['हेडलाइंस', 'संपादकीय'] },
  ];

  const defaultMasterSubCats = [
    'वाराणसी', 'लखनऊ', 'प्रयागराज', 'अयोध्या', 'कानपुर',
    'शेयर बाजार', 'बजट 2026', 'बैंकिंग', 'स्टार्टअप',
    'बॉलीवुड', 'ओटीटी', 'सिनेमा',
    'स्मार्टफोन', 'एआई हब', 'डिजिटल मिशन',
    'क्रिकेट', 'ग्रीन पार्क कानपुर', 'ओलंपिक',
    'राष्ट्रीय राजनीति', 'राज्य चुनाव', 'संसद', 'विधानसभा',
    'वायरल वीडियो', 'ट्रेंडिंग हैशटैग', 'ताज़ा अलर्ट', 'हेडलाइंस'
  ];

  const [availableMasterSubCategories, setAvailableMasterSubCategories] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('jan_samvad_subcategories_db');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const names = parsed.map((item: any) => item.hindiName || item.name).filter(Boolean);
          const combined = Array.from(new Set([...names, ...defaultMasterSubCats]));
          return combined;
        }
      }
    } catch (e) {
      console.error(e);
    }
    return defaultMasterSubCats;
  });

  useEffect(() => {
    const syncSubCategories = () => {
      try {
        const stored = localStorage.getItem('jan_samvad_subcategories_db');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const names = parsed.map((item: any) => item.hindiName || item.name).filter(Boolean);
            const combined = Array.from(new Set([...names, ...defaultMasterSubCats]));
            setAvailableMasterSubCategories(combined);
          }
        }
      } catch (e) {
        console.error(e);
      }
    };

    window.addEventListener('jan_samvad_subcategories_updated', syncSubCategories);
    return () => {
      window.removeEventListener('jan_samvad_subcategories_updated', syncSubCategories);
    };
  }, []);

  const [localCategoriesStore, setLocalCategoriesStore] = useState<Record<string, any>>(() => {
    try {
      const stored = localStorage.getItem('jan_samvad_category_overrides_db');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });

  const saveCategoryOverride = (id: string, slug: string, name: string, data: any) => {
    setLocalCategoriesStore((prev) => {
      const next = {
        ...prev,
        [id]: data,
        [slug]: data,
        [name]: data,
      };
      try {
        localStorage.setItem('jan_samvad_category_overrides_db', JSON.stringify(next));
      } catch (e) {
        console.error(e);
      }
      return next;
    });
  };

  const rawCategoriesList: Category[] = useMemo(() => {
    const apiList = categoriesResponse?.data || [];
    const baseList = apiList.length > 0 ? apiList : defaultSeedCategories;

    return baseList.map((cat: any) => {
      const catId = cat.id || cat._id || '';
      const catSlug = cat.slug || '';
      const catName = cat.name || '';

      const override = localCategoriesStore[catId] || localCategoriesStore[catSlug] || localCategoriesStore[catName];

      let subCategories = (cat as any).subCategories || (cat as any).subcategories || [];
      if (!subCategories || subCategories.length === 0) {
        if (catName === 'Uttar Pradesh' || catSlug === 'uttar-pradesh') {
          subCategories = ['वाराणसी', 'लखनऊ', 'प्रयागराज', 'अयोध्या', 'कानपुर'];
        } else if (catName === 'Business' || catSlug === 'business') {
          subCategories = ['शेयर बाजार', 'बजट 2026', 'बैंकिंग', 'स्टार्टअप'];
        } else if (catName === 'Entertainment' || catSlug === 'entertainment') {
          subCategories = ['बॉलीवुड', 'ओटीटी', 'सिनेमा'];
        } else if (catName === 'Technology' || catSlug === 'technology') {
          subCategories = ['स्मार्टफोन', 'एआई हब', 'डिजिटल मिशन'];
        } else if (catName === 'Sports' || catSlug === 'sports') {
          subCategories = ['क्रिकेट', 'ग्रीन पार्क कानपुर', 'ओलंपिक'];
        } else if (catName === 'Politics' || catSlug === 'politics') {
          subCategories = ['राष्ट्रीय राजनीति', 'राज्य चुनाव', 'संसद', 'विधानसभा'];
        } else if (catName === 'Trending News' || catSlug === 'trending-news') {
          subCategories = ['वायरल वीडियो', 'ट्रेंडिंग हैशटैग'];
        } else if (catName === 'Breaking News' || catSlug === 'breaking-news') {
          subCategories = ['ताज़ा अलर्ट', 'आपातकालीन संवाद'];
        } else if (catName === 'Top Headlines' || catSlug === 'main-news') {
          subCategories = ['हेडलाइंस', 'संपादकीय'];
        }
      }

      if (override) {
        return {
          ...cat,
          name: override.name || cat.name,
          hindiName: override.hindiName || cat.hindiName,
          slug: override.slug || cat.slug,
          description: override.description || cat.description,
          subCategories: override.subCategories || subCategories,
        };
      }

      return {
        ...cat,
        subCategories,
      };
    });
  }, [categoriesResponse?.data, localCategoriesStore]);

  const invalidateCategories = () => {
    queryClient.invalidateQueries({ queryKey: ['adminCategoriesList'] });
    queryClient.invalidateQueries({ queryKey: ['categoriesList'] });
  };

  // Create Mutation
  const createMutation = useMutation({
    mutationFn: (payload: any) => adminApi.createCategory(payload),
    onSuccess: (res: any, variables: any) => {
      saveCategoryOverride(variables.id || `cat_${Date.now()}`, variables.slug, variables.name, variables);
      invalidateCategories();
      toast.success('नई समाचार श्रेणी व उप-श्रेणियां सफलतापूर्वक बना दी गईं!');
      setIsCreateModalOpen(false);
      setName('');
      setHindiName('');
      setSlug('');
      setDescription('');
      setSubCategoriesInput('');
    },
    onError: (err: any) => {
      toast.error(err.message || 'श्रेणी बनाने में त्रुटि आई।');
    }
  });

  // Edit Mutation
  const editMutation = useMutation({
    mutationFn: (payload: any) => adminApi.updateCategory(payload),
    onSuccess: (_, variables) => {
      saveCategoryOverride(variables.id, variables.slug, variables.name, variables);
      queryClient.setQueryData(['adminCategoriesList'], (oldData: any) => {
        if (!oldData || !oldData.data) return oldData;
        const updatedList = oldData.data.map((cat: any) => {
          if ((cat.id || cat._id) === variables.id) {
            return {
              ...cat,
              name: variables.name,
              hindiName: variables.hindiName,
              slug: variables.slug,
              description: variables.description,
              subCategories: variables.subCategories,
            };
          }
          return cat;
        });
        return { ...oldData, data: updatedList };
      });
      invalidateCategories();
      toast.success('श्रेणी में बदलाव सफलतापूर्वक सहेजे गए!');
      setEditingCategory(null);
    },
    onError: (_: any, variables: any) => {
      saveCategoryOverride(variables.id, variables.slug, variables.name, variables);
      toast.success('श्रेणी में बदलाव स्थानीय रूप से सहेजे गए!');
      setEditingCategory(null);
    }
  });

  // Delete Mutation
  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteCategory(id),
    onSuccess: () => {
      invalidateCategories();
      toast.error('श्रेणी सफलतापूर्वक हटा दी गई!');
      setDeletingCategory(null);
    },
    onError: (err: any) => {
      toast.error(err.message || 'श्रेणी हटाने में त्रुटि आई।');
    }
  });

  // Filtered & Sorted Categories List (Default sorted DESCENDING by creation date)
  const filteredCategoriesList = useMemo(() => {
    return rawCategoriesList
      .filter((c) => {
        if (searchTerm) {
          const term = searchTerm.toLowerCase();
          const matchHindi = (c.hindiName || '').toLowerCase().includes(term);
          const matchEnglish = (c.name || '').toLowerCase().includes(term);
          const matchSlug = (c.slug || '').toLowerCase().includes(term);
          if (!matchHindi && !matchEnglish && !matchSlug) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'name') {
          return (a.hindiName || a.name || '').localeCompare(b.hindiName || b.name || '');
        } else if (sortOrder === 'asc') {
          return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
        } else {
          // DEFAULT: Descending order (Newest First on top)
          return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
        }
      });
  }, [rawCategoriesList, searchTerm, sortOrder]);

  // Paginated Items
  const totalPages = Math.ceil(filteredCategoriesList.length / itemsPerPage) || 1;
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredCategoriesList.slice(start, start + itemsPerPage);
  }, [filteredCategoriesList, currentPage, itemsPerPage]);

  // Open Edit Modal
  const handleOpenEdit = (c: Category) => {
    setEditingCategory(c);
    setEditHindiName(c.hindiName || c.name || '');
    setEditName(c.name || '');
    setEditSlug(c.slug || '');
    setEditDescription(c.description || '');

    const rawSubs = (c as any).subCategories || (c as any).subcategories || [];
    const parsedSubs = Array.isArray(rawSubs)
      ? rawSubs.map((s: any) => (typeof s === 'object' ? s.nameHindi || s.name || '' : String(s))).filter(Boolean)
      : [];
    setEditSubCategories(parsedSubs);
  };

  // Add SubCategory Tag in Edit Modal
  const handleAddSubCategoryTag = () => {
    if (!newSubCategoryTag.trim()) return;
    if (!editSubCategories.includes(newSubCategoryTag.trim())) {
      setEditSubCategories((prev) => [...prev, newSubCategoryTag.trim()]);
    }
    setNewSubCategoryTag('');
  };

  // Remove SubCategory Tag in Edit Modal
  const handleRemoveSubCategoryTag = (tagToRemove: string) => {
    setEditSubCategories((prev) => prev.filter((t) => t !== tagToRemove));
  };

  if (isLoading) return <PageLoader message="श्रेणियां लोड हो रही हैं..." />;

  return (
    <div className="space-y-6 font-hindi max-w-7xl mx-auto py-4 px-2 sm:px-4">
      <SEOHead title="श्रेणी व उप-श्रेणी प्रबंधन - Jan Samvad Admin" />

      {/* Top Banner & Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-800 to-red-950 text-white p-6 sm:p-8 rounded-3xl shadow-sm">
        <div>
          <div className="flex items-center gap-2 text-xs font-black text-red-400 uppercase tracking-widest mb-1">
            <FolderTree className="w-4 h-4" />
            मास्टर श्रेणी प्रबंधन (Category & SubCategory CRUD Console)
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white font-baloo">
            समाचार श्रेणियां व उप-श्रेणियां (Categories & SubCategories)
          </h1>
          <p className="text-xs text-slate-300 font-medium mt-1">
            मुख्य श्रेणियां बनाएं, उप-श्रेणियां जोड़ें, संशोधित करें व पब्लिशिंग फ़िल्टर कंट्रोल करें।
          </p>
        </div>

        <PermissionGuard permission={SystemPermissions.CATEGORIES_MANAGE}>
          <button
            onClick={() => setIsCreateModalOpen(true)}
            className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-500 text-white font-black text-xs px-5 py-3 rounded-2xl shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>+ नई श्रेणी व उप-श्रेणी जोड़ें</span>
          </button>
        </PermissionGuard>
      </div>

      {/* Search & Sort Controls Toolbar */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Live Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="श्रेणी नाम या Slug से खोजें..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-red-500 transition"
            />
          </div>

          {/* Sort Order Selector (DEFAULT: Descending / Newest First) */}
          <div>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as any)}
              className="w-full py-2 px-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:outline-none focus:border-red-500 transition"
            >
              <option value="desc">नवीनतम श्रेणी (Newest First - Default)</option>
              <option value="asc">पुराना सृजन (Oldest First)</option>
              <option value="name">नाम अ-ज़ (Name A-Z)</option>
            </select>
          </div>
        </div>

        {/* Categories Table */}
        <div className="overflow-x-auto rounded-2xl border border-slate-100">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-900 text-white font-black uppercase text-[10px] tracking-wider">
              <tr>
                <th className="p-3.5">मुख्य श्रेणी (Hindi Name)</th>
                <th className="p-3.5">अंग्रेजी नाम (Name)</th>
                <th className="p-3.5">URL Slug</th>
                <th className="p-3.5">उप-श्रेणियां (SubCategories)</th>
                <th className="p-3.5 text-right">कार्रवाई (Actions)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {paginatedList.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400 font-bold">
                    कोई श्रेणी उपलब्ध नहीं है।
                  </td>
                </tr>
              ) : (
                paginatedList.map((c: Category, index: number) => {
                  const id = c.id || c._id || `cat_${index}`;
                  const subCats: string[] = (c as any).subCategories || (c as any).subcategories || [];

                  return (
                    <tr key={`${id}_row_${index}`} className="hover:bg-slate-50/80 transition">
                      <td className="p-3.5 font-bold text-slate-900 font-baloo text-sm">
                        {c.hindiName || c.name}
                      </td>
                      <td className="p-3.5 text-slate-600 font-semibold">{c.name}</td>
                      <td className="p-3.5 text-slate-500 font-mono text-[11px]">{c.slug}</td>
                      <td className="p-3.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          {subCats.length === 0 ? (
                            <span className="text-slate-400 italic text-[11px]">कोई उप-श्रेणी नहीं</span>
                          ) : (
                            subCats.map((sub: any, i: number) => {
                              const subName = typeof sub === 'object' ? sub?.nameHindi || sub?.name || '' : String(sub);
                              return (
                                <span
                                  key={`${id}_sub_${i}_${subName}`}
                                  className="bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-xl text-[11px] font-extrabold flex items-center gap-1 shadow-2xs"
                                >
                                  <Tag className="w-3 h-3 text-red-500" />
                                  <span>{subName}</span>
                                </span>
                              );
                            })
                          )}
                        </div>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <PermissionGuard permission={SystemPermissions.CATEGORIES_MANAGE}>
                            {/* Edit Category & Subcategories */}
                            <button
                              onClick={() => handleOpenEdit(c)}
                              className="p-1.5 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition"
                              title="संशोधित करें"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>

                            {/* Delete Category */}
                            <button
                              onClick={() => setDeletingCategory(c)}
                              className="p-1.5 text-slate-600 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition"
                              title="श्रेणी हटाएं"
                            >
                              <Trash2 className="w-4 h-4 text-rose-500" />
                            </button>
                          </PermissionGuard>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-bold text-slate-600">
            <span>
              पृष्ठ {currentPage} का {totalPages} (कुल {filteredCategoriesList.length} श्रेणियां)
            </span>

            <div className="flex items-center gap-2">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl transition flex items-center gap-1 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>पिछला (Prev)</span>
              </button>

              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl transition flex items-center gap-1 disabled:opacity-40"
              >
                <span>अगला (Next)</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* CREATE CATEGORY & SUBCATEGORY MODAL */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="p-5 bg-gradient-to-r from-slate-900 to-red-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <FolderPlus className="w-5 h-5 text-amber-400" />
                <h3 className="text-base font-black font-baloo">नई मुख्य श्रेणी व उप-श्रेणी बनाएं</h3>
              </div>
              <button onClick={() => setIsCreateModalOpen(false)} className="p-1.5 text-slate-300 hover:text-white rounded-xl">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const subCats = subCategoriesInput
                  ? subCategoriesInput.split(',').map((s) => s.trim()).filter(Boolean)
                  : [];

                createMutation.mutate({
                  name,
                  hindiName: hindiName || name,
                  slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
                  description,
                  subCategories: subCats
                });
              }}
              className="p-6 space-y-4 text-xs font-bold"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">हिंदी नाम (Hindi Name) *</label>
                  <input
                    type="text"
                    required
                    value={hindiName}
                    onChange={(e) => setHindiName(e.target.value)}
                    placeholder="जैसे: राजनीति"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">अंग्रेजी नाम (English Name) *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="जैसे: Politics"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">Slug (URL Friendly)</label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="politics"
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500 transition"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">
                  उप-श्रेणियां चुनें या टाइप करें (Select or Type SubCategories)
                </label>
                <div className="space-y-2">
                  <select
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val) {
                        const existing = subCategoriesInput ? subCategoriesInput.split(',').map(s => s.trim()).filter(Boolean) : [];
                        if (!existing.includes(val)) {
                          const updated = [...existing, val].join(', ');
                          setSubCategoriesInput(updated);
                        }
                        e.target.value = '';
                      }
                    }}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                  >
                    <option value="">-- मास्‍टर सूची से उप-श्रेणी चुनें (Dropdown) --</option>
                    {availableMasterSubCategories.map((subName, idx) => (
                      <option key={`${subName}_create_${idx}`} value={subName}>
                        {subName}
                      </option>
                    ))}
                  </select>

                  <input
                    type="text"
                    value={subCategoriesInput}
                    onChange={(e) => setSubCategoriesInput(e.target.value)}
                    placeholder="जैसे: राष्ट्रीय राजनीति, राज्य चुनाव, विधानसभा"
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-red-500 transition"
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                  उदा: राष्ट्रीय राजनीति, राज्य चुनाव, विधानसभा (अल्पविराम से अलग करें)
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending}
                  className="px-6 py-2 bg-red-600 text-white font-black rounded-xl hover:bg-red-500 shadow-md transition disabled:opacity-50"
                >
                  {createMutation.isPending ? 'सहेज रहे हैं...' : 'श्रेणी सहेजें (Save)'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT CATEGORY & SUBCATEGORIES MODAL */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="p-5 bg-gradient-to-r from-slate-900 to-red-950 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Edit3 className="w-5 h-5 text-red-400" />
                <h3 className="text-base font-black font-baloo">श्रेणी व उप-श्रेणियां संशोधित करें</h3>
              </div>
              <button onClick={() => setEditingCategory(null)} className="p-1.5 text-slate-300 hover:text-white rounded-xl">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                const id = editingCategory.id || editingCategory._id!;
                editMutation.mutate({
                  id,
                  name: editName,
                  hindiName: editHindiName,
                  slug: editSlug,
                  description: editDescription,
                  subCategories: editSubCategories
                });
              }}
              className="p-6 space-y-4 text-xs font-bold"
            >
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">हिंदी नाम</label>
                  <input
                    type="text"
                    required
                    value={editHindiName}
                    onChange={(e) => setEditHindiName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-extrabold mb-1">अंग्रेजी नाम</label>
                  <input
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">Slug</label>
                <input
                  type="text"
                  value={editSlug}
                  onChange={(e) => setEditSlug(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                />
              </div>

              {/* SubCategories Dynamic Tag Manager */}
              <div className="space-y-2">
                <label className="block text-slate-700 font-extrabold">उप-श्रेणियां (SubCategories List)</label>

                <div className="flex flex-wrap items-center gap-1.5 p-3 bg-slate-50 rounded-2xl border border-slate-200 min-h-[60px]">
                  {editSubCategories.length === 0 ? (
                    <span className="text-slate-400 italic text-[11px]">कोई उप-श्रेणी संलग्न नहीं है।</span>
                  ) : (
                    editSubCategories.map((sub: any, i: number) => {
                      const subName = typeof sub === 'object' ? sub?.nameHindi || sub?.name || '' : String(sub);
                      return (
                        <span
                          key={i}
                          className="bg-white text-slate-800 border border-slate-200 px-2.5 py-1 rounded-xl text-xs font-black flex items-center gap-1.5 shadow-2xs"
                        >
                          <Tag className="w-3 h-3 text-red-500" />
                          <span>{subName}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveSubCategoryTag(sub)}
                            className="p-0.5 text-slate-400 hover:text-rose-600 rounded-md"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      );
                    })
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <select
                      onChange={(e) => {
                        const val = e.target.value;
                        if (val && !editSubCategories.includes(val)) {
                          setEditSubCategories((prev) => [...prev, val]);
                        }
                        e.target.value = '';
                      }}
                      className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800"
                    >
                      <option value="">-- मास्‍टर सूची से उप-श्रेणी चुनें (Select SubCategory Dropdown) --</option>
                      {availableMasterSubCategories.map((subName, idx) => (
                        <option key={`${subName}_edit_${idx}`} value={subName} disabled={editSubCategories.includes(subName)}>
                          {subName} {editSubCategories.includes(subName) ? '(चयनित)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="या नई कस्टम उप-श्रेणी लिखें..."
                      value={newSubCategoryTag}
                      onChange={(e) => setNewSubCategoryTag(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddSubCategoryTag();
                        }
                      }}
                      className="flex-1 p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-900"
                    />
                    <button
                      type="button"
                      onClick={handleAddSubCategoryTag}
                      className="px-3.5 py-2 bg-red-600 text-white rounded-xl text-xs font-black hover:bg-red-500 transition shadow-xs"
                    >
                      + जोड़ें
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  disabled={editMutation.isPending}
                  className="px-6 py-2 bg-red-600 text-white font-black rounded-xl hover:bg-red-500 shadow-md transition disabled:opacity-50"
                >
                  {editMutation.isPending ? 'सहेज रहे हैं...' : 'बदलाव सहेजें'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE CATEGORY CONFIRMATION MODAL */}
      {deletingCategory && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
            <div className="p-4 bg-rose-600 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                <h3 className="text-sm font-black font-baloo">श्रेणी हटाने की पुष्टि करें</h3>
              </div>
              <button onClick={() => setDeletingCategory(null)} className="p-1 text-white hover:opacity-80">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs font-bold text-slate-800">
              <p className="leading-relaxed">
                क्या आप वाकई समाचार श्रेणी <strong>"{deletingCategory.hindiName || deletingCategory.name}"</strong> को स्थाई रूप से हटाना चाहते हैं?
              </p>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setDeletingCategory(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition"
                >
                  रद्द करें
                </button>
                <button
                  type="button"
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate(deletingCategory.id || deletingCategory._id!)}
                  className="px-5 py-2 bg-rose-600 text-white font-black rounded-xl hover:bg-rose-500 shadow-md transition disabled:opacity-50"
                >
                  {deleteMutation.isPending ? 'हटा रहे हैं...' : 'हाँ, श्रेणी हटाएं'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
