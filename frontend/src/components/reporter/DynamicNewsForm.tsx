import React, { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '../../api/category.api';
import { newsApi } from '../../api/news.api';
import { mediaApi } from '../../api/media.api';
import { toast } from '../../stores/toastStore';
import { NewsItem, CategoryItem } from '../../types';
import { 
  Send, 
  Save, 
  ArrowLeft, 
  ImageIcon, 
  Video, 
  MapPin, 
  Tag, 
  FileText, 
  Sparkles, 
  Upload, 
  Loader2,
  CheckSquare,
  MessageSquare
} from 'lucide-react';

const INDIA_STATES = [
  'उत्तर प्रदेश (Uttar Pradesh)',
  'बिहार (Bihar)',
  'मध्य प्रदेश (Madhya Pradesh)',
  'दिल्ली (Delhi NCR)',
  'राजस्थान (Rajasthan)',
  'महाराष्ट्र (Maharashtra)',
  'उत्तराखंड (Uttarakhand)',
  'हरियाणा (Haryana)',
  'पंजाब (Punjab)',
  'पश्चिम बंगाल (West Bengal)',
  'झारखंड (Jharkhand)',
  'गुजरात (Gujarat)',
  'छत्तीसगढ़ (Chhattisgarh)',
  'असम (Assam)',
  'तमिलनाडु (Tamil Nadu)',
  'कर्नाटक (Karnataka)',
  'तेलंगाना (Telangana)',
  'केरल (Kerala)',
  'ओडिशा (Odisha)',
  'हिमाचल प्रदेश (Himachal Pradesh)',
  'जम्मू एवं कश्मीर (Jammu & Kashmir)',
  'गोवा (Goa)',
  'चंडीगढ़ (Chandigarh)',
  'लद्दाख (Ladakh)',
];

// Pure Subject Categories (Strictly NO news types like Breaking/Trending)
const PURE_SUBJECT_CATEGORIES = [
  { id: 'politics', nameHindi: 'राजनीति', name: 'Politics', slug: 'politics' },
  { id: 'sports', nameHindi: 'खेल', name: 'Sports', slug: 'sports' },
  { id: 'technology', nameHindi: 'टेक्नोलॉजी', name: 'Technology', slug: 'technology' },
  { id: 'entertainment', nameHindi: 'मनोरंजन', name: 'Entertainment', slug: 'entertainment' },
  { id: 'business', nameHindi: 'व्यापार / बिज़नेस', name: 'Business', slug: 'business' },
  { id: 'national', nameHindi: 'राष्ट्रीय', name: 'National', slug: 'national' },
  { id: 'international', nameHindi: 'अंतरराष्ट्रीय', name: 'International', slug: 'international' },
  { id: 'uttar-pradesh', nameHindi: 'उत्तर प्रदेश', name: 'Uttar Pradesh', slug: 'uttar-pradesh' },
  { id: 'education', nameHindi: 'शिक्षा', name: 'Education', slug: 'education' },
  { id: 'health', nameHindi: 'स्वास्थ्य', name: 'Health', slug: 'health' },
  { id: 'crime', nameHindi: 'क्राइम', name: 'Crime', slug: 'crime' },
  { id: 'lifestyle', nameHindi: 'लाइफस्टाइल', name: 'Lifestyle', slug: 'lifestyle' },
  { id: 'religion', nameHindi: 'धर्म व संस्कृति', name: 'Religion', slug: 'religion' },
  { id: 'agriculture', nameHindi: 'कृषि', name: 'Agriculture', slug: 'agriculture' },
  { id: 'jobs', nameHindi: 'नौकरी व करियर', name: 'Jobs', slug: 'jobs' },
];

// Dynamic Sub-Category Dictionary per selected Subject Category
const SUBCATEGORY_MAP: Record<string, string[]> = {
  'politics': ['National Politics', 'State Politics', 'Assembly Elections', 'Parliament', 'Political Statements', 'Budget'],
  'sports': ['Cricket', 'Football', 'Olympics', 'IPL', 'Hockey', 'Tennis'],
  'technology': ['AI', 'Smartphones', 'Gadgets', 'Digital Mission', 'Social Media'],
  'entertainment': ['Bollywood', 'OTT', 'Cinema', 'TV Serials', 'Music'],
  'business': ['Stock Market', 'Banking', 'Startup', 'Gold-Silver', 'Corporate'],
  'national': ['Central Govt', 'Supreme Court', 'Defense', 'National Policies'],
  'international': ['Global News', 'Foreign Affairs', 'World Economy', 'NRI'],
  'uttar-pradesh': ['Varanasi', 'Lucknow', 'Prayagraj', 'Ayodhya', 'Kanpur', 'Gorakhpur', 'Agra', 'Meerut'],
  'education': ['Board Exams', 'Universities', 'Competitive Exams', 'Results'],
  'health': ['Medical Science', 'Hospitals', 'Fitness & Wellness', 'Disease Alert'],
  'crime': ['Local Crime', 'Cyber Crime', 'Police Action', 'Court Cases'],
  'lifestyle': ['Travel', 'Food & Recipe', 'Fashion', 'Relationship'],
  'religion': ['Mandir & Teerth', 'Festive Updates', 'Astrology', 'Spiritual'],
  'agriculture': ['Farmers Policy', 'Crop Prices', 'Monsoon & Farming'],
  'jobs': ['Govt Jobs', 'Admit Cards', 'Recruitment Results', 'Private Jobs'],
};

interface DynamicNewsFormProps {
  editingItem?: NewsItem | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export const DynamicNewsForm: React.FC<DynamicNewsFormProps> = ({
  editingItem,
  onSuccess,
  onCancel,
}) => {
  // 1. Basic Information
  const [headline, setHeadline] = useState('');
  const [subject, setSubject] = useState('');
  const [summary, setSummary] = useState('');
  
  // 2. Category & Dynamic SubCategory
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('');

  // 3. Location Details
  const [stateText, setStateText] = useState('उत्तर प्रदेश (Uttar Pradesh)');
  const [districtText, setDistrictText] = useState('');
  const [tehsilText, setTehsilText] = useState('');
  const [place, setPlace] = useState('');
  const [address, setAddress] = useState('');

  // 4. Media
  const [imageUrl, setImageUrl] = useState('');
  const [youtubeVideoUrl, setYoutubeVideoUrl] = useState('');

  // 5. Content
  const [content, setContent] = useState('');

  // 6. News Options / Flags
  const [isBreaking, setIsBreaking] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [isTrending, setIsTrending] = useState(false);
  const [allowComments, setAllowComments] = useState(true);

  // Loading States
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // Fetch Categories from DB
  const { data: categoryData } = useQuery({
    queryKey: ['dbCategories'],
    queryFn: () => categoryApi.getCategories(),
  });
  const dbCategories: CategoryItem[] = useMemo(() => categoryData?.data || [], [categoryData?.data]);

  // 1. Standalone Master Sub-Categories list from Admin
  const [adminSubCategories, setAdminSubCategories] = useState<any[]>(() => {
    try {
      const stored = localStorage.getItem('jan_samvad_subcategories_db');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error(e);
    }
    return [];
  });

  useEffect(() => {
    const handleSync = () => {
      try {
        const stored = localStorage.getItem('jan_samvad_subcategories_db');
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) setAdminSubCategories(parsed);
        }
      } catch (e) {
        console.error(e);
      }
    };
    window.addEventListener('jan_samvad_subcategories_updated', handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      window.removeEventListener('jan_samvad_subcategories_updated', handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, []);

  // Combined subject-based categories list (Pure list + DB categories created by Admin)
  const categoryOptions = useMemo(() => {
    const map = new Map<string, { id: string; nameHindi: string; name: string }>();
    PURE_SUBJECT_CATEGORIES.forEach((c) => map.set(c.id, { id: c.id, nameHindi: c.nameHindi, name: c.name }));
    
    dbCategories.forEach((c: any) => {
      const cId = c._id || c.id || c.slug;
      const cName = c.nameHindi || c.name;
      // Filter out raw breaking/trending special keys if any exist in DB
      if (cId && !String(cId).includes('SPECIAL_') && !String(cId).includes('breaking') && !String(cId).includes('trending')) {
        map.set(String(cId), { id: String(cId), nameHindi: cName, name: c.name || cName });
      }
    });

    return Array.from(map.values());
  }, [dbCategories]);

  // Resolve dynamic subcategories strictly for selected Category (DB Categories + Master Admin List + Defaults)
  const availableSubCategories = useMemo(() => {
    if (!selectedCategoryId) return [];

    const keyLower = String(selectedCategoryId).trim().toLowerCase();

    let list: string[] = [];

    // 1. Check in MongoDB DB categories created/updated by Admin
    const selCat = dbCategories.find((c: any) => {
      const cId = String(c._id || c.id || '').trim().toLowerCase();
      const cSlug = String(c.slug || '').trim().toLowerCase();
      const cName = String(c.name || '').trim().toLowerCase();
      const cHindi = String(c.nameHindi || '').trim().toLowerCase();
      return cId === keyLower || cSlug === keyLower || cName === keyLower || cHindi === keyLower;
    });

    if (selCat) {
      const dbSubs = (selCat as any).subCategories || (selCat as any).subcategories || [];
      if (Array.isArray(dbSubs) && dbSubs.length > 0) {
        list = dbSubs.map((s: any) => typeof s === 'string' ? s : s.nameHindi || s.name || s.slug);
      }
    }

    // 2. Check static subject dictionary
    if (list.length === 0) {
      for (const [mapKey, mapValues] of Object.entries(SUBCATEGORY_MAP)) {
        if (keyLower === mapKey || keyLower.includes(mapKey) || mapKey.includes(keyLower)) {
          list = mapValues;
          break;
        }
      }
    }

    // 3. Merge with Admin standalone subcategories list
    if (adminSubCategories.length > 0) {
      const existingSet = new Set(list.map((s) => s.toLowerCase()));
      adminSubCategories.forEach((subObj: any) => {
        const nameVal = subObj.hindiName || subObj.name || subObj.slug;
        if (nameVal && !existingSet.has(String(nameVal).toLowerCase())) {
          list.push(nameVal);
        }
      });
    }

    return list;
  }, [selectedCategoryId, dbCategories, adminSubCategories]);

  // Pre-fill form values when editing
  useEffect(() => {
    if (editingItem) {
      setHeadline(editingItem.title || '');
      setSubject(editingItem.subject || '');
      setSummary(editingItem.shortDescription || editingItem.summary || '');

      let catId = typeof editingItem.category === 'object' && editingItem.category
        ? (editingItem.category as any)._id || (editingItem.category as any).id || (editingItem.category as any).slug
        : editingItem.category || '';

      setSelectedCategoryId(String(catId));
      setSelectedSubCategory(editingItem.subCategory || '');

      setContent(editingItem.content || '');
      setImageUrl(editingItem.imageUrl || (editingItem as any).image || (editingItem as any).featuredImage || '');
      setYoutubeVideoUrl(editingItem.youtubeVideoUrl || '');

      setIsBreaking(!!(editingItem as any).isBreaking);
      setIsFeatured(!!(editingItem as any).isFeatured);
      setIsTrending(!!(editingItem as any).isTrending);
      setAllowComments((editingItem as any).allowComments !== undefined ? !!(editingItem as any).allowComments : true);

      setPlace(editingItem.place || (editingItem as any).location?.place || '');
      setAddress(editingItem.address || (editingItem as any).location?.address || '');

      const stRaw = (editingItem as any).state || (editingItem as any).location?.state;
      setStateText(stRaw ? (typeof stRaw === 'object' ? stRaw.nameHindi || stRaw.name || '' : String(stRaw)) : 'उत्तर प्रदेश (Uttar Pradesh)');

      const distRaw = (editingItem as any).district || (editingItem as any).location?.district;
      setDistrictText(distRaw ? (typeof distRaw === 'object' ? distRaw.nameHindi || distRaw.name || '' : String(distRaw)) : '');

      const tehRaw = (editingItem as any).tehsil || (editingItem as any).location?.tehsil;
      setTehsilText(tehRaw ? (typeof tehRaw === 'object' ? tehRaw.nameHindi || tehRaw.name || '' : String(tehRaw)) : '');
    } else {
      setHeadline('');
      setSubject('');
      setSummary('');
      setSelectedCategoryId('');
      setSelectedSubCategory('');
      setStateText('उत्तर प्रदेश (Uttar Pradesh)');
      setDistrictText('');
      setTehsilText('');
      setPlace('');
      setAddress('');
      setImageUrl('');
      setYoutubeVideoUrl('');
      setContent('');
      setIsBreaking(false);
      setIsFeatured(false);
      setIsTrending(false);
      setAllowComments(true);
    }
  }, [editingItem]);

  // Local System Image Upload Handler
  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingImage(true);
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result as string;
        try {
          const uploadRes = await mediaApi.uploadDirectFile({
            base64Data: base64String,
            fileName: file.name,
            contentType: file.type,
          });
          if (uploadRes?.data?.publicUrl || uploadRes?.data?.fileUrl) {
            setImageUrl(uploadRes.data.publicUrl || uploadRes.data.fileUrl);
            toast.success('फोटो सफलतापूर्वक अपलोड हो गई!');
          } else {
            setImageUrl(base64String);
            toast.info('फोटो प्रीव्यू सेट हो गया है।');
          }
        } catch {
          setImageUrl(base64String);
          toast.success('फोटो प्रीव्यू सेट हो गई।');
        } finally {
          setIsUploadingImage(false);
        }
      };
      reader.readAsDataURL(file);
    } catch (err) {
      console.error('Image upload failed:', err);
      setIsUploadingImage(false);
    }
  };

  // Submit Handler (Draft or Review Submission)
  const handleSubmit = async (targetStatus: 'SUBMITTED' | 'DRAFT') => {
    if (!headline.trim()) {
      toast.error('कृपया समाचार का शीर्षक दर्ज करें।');
      return;
    }
    if (headline.trim().length < 2) {
      toast.error('समाचार शीर्षक कम से कम 2 अक्षरों का होना चाहिए।');
      return;
    }
    if (!selectedCategoryId) {
      toast.error('कृपया समाचार की मुख्य श्रेणी (Category) चुनें।');
      return;
    }
    if (!summary.trim()) {
      toast.error('कृपया संक्षिप्त विवरण (Short Summary) दर्ज करें।');
      return;
    }
    if (!content.trim()) {
      toast.error('कृपया समाचार का विस्तृत विवरण (Full News Content) दर्ज करें।');
      return;
    }
    if (content.trim().length < 2) {
      toast.error('समाचार विवरण कम से कम 2 अक्षरों का होना चाहिए।');
      return;
    }

    setIsSubmitting(true);

    const finalState = stateText.trim();
    const finalDistrict = districtText.trim();
    const finalTehsil = tehsilText.trim();
    const computedPlace = place.trim() || finalTehsil || finalDistrict || finalState;
    const computedAddress = address.trim() || [computedPlace, finalState, 'भारत'].filter(Boolean).join(', ');
    const finalImageUrl = imageUrl.trim();

    try {
      const payload: any = {
        title: headline.trim(),
        titleHindi: headline.trim(),
        subject: subject.trim(),
        shortDescription: summary.trim(),
        content: content,
        category: selectedCategoryId,
        subCategory: selectedSubCategory,
        place: computedPlace,
        address: computedAddress,
        state: finalState,
        district: finalDistrict,
        tehsil: finalTehsil,
        imageUrl: finalImageUrl,
        featuredImage: finalImageUrl,
        youtubeVideoUrl: youtubeVideoUrl.trim(),
        isBreaking: isBreaking,
        isFeatured: isFeatured,
        isTrending: isTrending,
        allowComments: allowComments,
        status: targetStatus,
      };

      if (editingItem && (editingItem._id || editingItem.id)) {
        payload.id = editingItem._id || editingItem.id;
        const res = await newsApi.updateNews(payload);
        if (res.success) {
          toast.success(
            targetStatus === 'DRAFT'
              ? 'खबर ड्राफ्ट के रूप में सफलतापूर्वक अपडेट की गई।'
              : 'खबर सब-एडमिन समीक्षा के लिए अद्यतन (Update) कर दी गई!'
          );
          onSuccess();
        }
      } else {
        const res = await newsApi.createNews(payload);
        if (res.success) {
          toast.success(
            targetStatus === 'DRAFT'
              ? 'खबर डेटाबेस में ड्राफ्ट के रूप में सहेजी गई।'
              : 'आपकी खबर सब-एडमिन समीक्षा के लिए सफलतापूर्वक सबमिट कर दी गई!'
          );
          onSuccess();
        }
      }
    } catch (err: any) {
      const serverErrors = err?.response?.data?.errors || err?.data?.errors;
      if (Array.isArray(serverErrors) && serverErrors.length > 0) {
        const firstErrMsg = serverErrors.map((e: any) => e.message || `${e.field}: invalid`).join(' | ');
        toast.error(`त्रुटि: ${firstErrMsg}`);
      } else {
        toast.error(err?.response?.data?.message || err?.message || 'खबर सहेजने में त्रुटि आई।');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6 font-hindi">
      {/* Header Bar */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-black text-blue-600 uppercase tracking-widest mb-1">
            <Sparkles className="w-4 h-4 text-blue-500" />
            न्यूज़ रिपोर्टर फॉर्म (Newspaper Standard Form)
          </div>
          <h2 className="text-xl font-black text-slate-900 font-baloo">
            {editingItem ? '✏️ खबर संशोधित करें (Edit Story)' : '🎤 नई खबर दर्ज करें (Create Story)'}
          </h2>
          <p className="text-xs text-slate-500 font-medium mt-0.5">
            समाचार पत्र मानकों के अनुसार सुव्यवस्थित, श्रेणीबद्ध एवं सरल फॉर्म।
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-black rounded-xl transition flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>रद्द करें (Cancel)</span>
        </button>
      </div>

      <form onSubmit={(e) => e.preventDefault()} className="space-y-6 text-xs font-bold">
        {/* SECTION 1: 📰 BASIC NEWS INFORMATION */}
        <div className="space-y-4 bg-slate-50/70 p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-2 text-blue-700 font-black text-sm border-b border-slate-200 pb-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <span>1. समाचार बुनियादी जानकारी (BASIC NEWS INFORMATION)</span>
          </div>

          {/* Headline & Subject */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-800 font-extrabold mb-1">
                समाचार शीर्षक / Headline *
              </label>
              <input
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="जैसे: वाराणसी में स्मार्ट सिटी परियोजना की समीक्षा बैठक..."
                className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500 transition"
              />
              {headline.length > 0 && headline.trim().length < 2 && (
                <p className="text-[11px] font-bold text-rose-500 mt-1">
                  ⚠️ समाचार शीर्षक कम से कम 2 अक्षरों का होना चाहिए (Minimum 2 characters required)
                </p>
              )}
            </div>

            <div>
              <label className="block text-slate-800 font-extrabold mb-1">
                विषय / Subject / Tagline (Optional)
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="जैसे: श्रद्धालुओं एवं नागरिकों की सुरक्षा को देखते हुए लिया गया फैसला"
                className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500 transition"
              />
            </div>
          </div>

          {/* Short Summary */}
          <div>
            <label className="block text-slate-800 font-extrabold mb-1">
              संक्षिप्त विवरण / Short Summary (1–3 Lines) *
            </label>
            <input
              type="text"
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="जैसे: वाराणसी प्रशासन ने श्रद्धालुओं की बढ़ती संख्या को ध्यान में रखते हुए सुरक्षा व्यवस्था का नया प्लान तैयार किया है।"
              className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500 transition"
            />
          </div>

          {/* Category & Dynamic SubCategory Dropdowns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-slate-800 font-extrabold mb-1 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-blue-600" />
                <span>मुख्य श्रेणी / Category *</span>
              </label>
              <select
                value={selectedCategoryId}
                onChange={(e) => {
                  setSelectedCategoryId(e.target.value);
                  setSelectedSubCategory('');
                }}
                className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500 transition cursor-pointer"
              >
                <option value="">-- मुख्य श्रेणी चुनें (Select Category) * --</option>
                {categoryOptions.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nameHindi} ({cat.name})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-800 font-extrabold mb-1 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-slate-500" />
                <span>उप-श्रेणी / SubCategory (Dynamic - Optional)</span>
              </label>
              <select
                value={selectedSubCategory}
                onChange={(e) => setSelectedSubCategory(e.target.value)}
                disabled={!selectedCategoryId}
                className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500 disabled:opacity-50 disabled:bg-slate-100 transition cursor-pointer"
              >
                <option value="">
                  {selectedCategoryId ? '-- (वैकल्पिक / Select SubCategory) --' : '-- पहले मुख्य श्रेणी चुनें --'}
                </option>
                {availableSubCategories.map((sub: string, idx: number) => (
                  <option key={idx} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* SECTION 2: 📍 LOCATION DETAILS */}
        <div className="space-y-4 bg-slate-50/70 p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-2 text-blue-700 font-black text-sm border-b border-slate-200 pb-2">
            <MapPin className="w-4 h-4 text-blue-600" />
            <span>2. लोकेशन विवरण (LOCATION DETAILS)</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-extrabold mb-1">राज्य / State *</label>
              <select
                value={stateText}
                onChange={(e) => setStateText(e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500 transition cursor-pointer"
              >
                {INDIA_STATES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-extrabold mb-1">ज़िला / District (Optional)</label>
              <input
                type="text"
                value={districtText}
                onChange={(e) => setDistrictText(e.target.value)}
                placeholder="जैसे: वाराणसी"
                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500 transition"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-extrabold mb-1">तहसील या शहर / Tehsil/City (Optional)</label>
              <input
                type="text"
                value={tehsilText}
                onChange={(e) => setTehsilText(e.target.value)}
                placeholder="जैसे: पिंडरा"
                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-extrabold mb-1">स्थान नाम / Place Name (Optional)</label>
              <input
                type="text"
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                placeholder="जैसे: सारनाथ चौराहा"
                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500 transition"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-extrabold mb-1">विस्तृत पता / Full Address (Optional)</label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="जैसे: सारनाथ संग्रहालय के पास, वाराणसी"
                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500 transition"
              />
            </div>
          </div>
        </div>

        {/* SECTION 3: 🖼️ MEDIA */}
        <div className="space-y-4 bg-slate-50/70 p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-2 text-blue-700 font-black text-sm border-b border-slate-200 pb-2">
            <ImageIcon className="w-4 h-4 text-blue-600" />
            <span>3. मीडिया फ़ाइलें (FEATURED MEDIA)</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Primary Option: Local System Upload */}
            <div className="space-y-2">
              <label className="block text-slate-800 font-extrabold">
                मुख्य फ़ोटो / Featured Image * [ Primary Upload ]
              </label>
              <div className="flex items-center gap-3">
                <label className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl shadow cursor-pointer transition flex items-center gap-2 shrink-0">
                  {isUploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                  <span>फ़ोटो अपलोड करें (Upload Image)</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="hidden"
                  />
                </label>
                <span className="text-[11px] text-slate-500 font-medium">या वेब लिंक नीचे दर्ज करें</span>
              </div>

              {/* Secondary Option: URL Text Input */}
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="या फ़ोटो URL दर्ज करें (e.g. https://domain.com/image.jpg)..."
                className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500 transition"
              />
            </div>

            {/* YouTube Video URL */}
            <div>
              <label className="block text-slate-800 font-extrabold mb-1 flex items-center gap-1.5">
                <Video className="w-4 h-4 text-red-500" />
                <span>यूट्यूब वीडियो URL / YouTube Video URL (Optional)</span>
              </label>
              <input
                type="url"
                value={youtubeVideoUrl}
                onChange={(e) => setYoutubeVideoUrl(e.target.value)}
                placeholder="जैसे: https://www.youtube.com/watch?v=..."
                className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500 transition"
              />
            </div>
          </div>

          {/* Live Image Preview Box */}
          {imageUrl && (
            <div className="relative w-full h-44 rounded-2xl overflow-hidden border border-slate-200 bg-slate-900">
              <img src={imageUrl} alt="News Preview" className="w-full h-full object-cover" />
              <span className="absolute top-2 left-2 bg-slate-900/85 text-white text-[10px] font-bold px-3 py-1 rounded-lg border border-slate-700">
                📷 फोटो प्रीव्यू (Live Selected Image Preview)
              </span>
            </div>
          )}
        </div>

        {/* SECTION 4: 📝 FULL NEWS ARTICLE CONTENT */}
        <div className="space-y-3 bg-slate-50/70 p-5 rounded-2xl border border-slate-200">
          <div className="flex items-center gap-2 text-blue-700 font-black text-sm border-b border-slate-200 pb-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <span>4. समाचार विस्तृत सामग्री (FULL NEWS ARTICLE CONTENT) *</span>
          </div>

          <textarea
            rows={8}
            required
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="यहाँ अपनी खबर की विस्तृत सामग्री विस्तार से दर्ज करें..."
            className="w-full p-3.5 bg-white border border-slate-200 rounded-2xl text-xs font-bold text-slate-900 focus:outline-none focus:border-blue-500 transition"
          />
          {content.length > 0 && content.trim().length < 2 && (
            <p className="text-[11px] font-bold text-rose-500 mt-1">
              ⚠️ समाचार विवरण कम से कम 2 अक्षरों का होना चाहिए (Minimum 2 characters required)
            </p>
          )}
        </div>

        {/* SECTION 5: ⚙️ HOMEPAGE SECTIONS PLACEMENT & FLAGS */}
        <div className="space-y-4 bg-slate-50/70 p-5 rounded-2xl border border-slate-200 font-hindi">
          <div className="flex items-center gap-2 text-blue-700 font-black text-sm border-b border-slate-200 pb-2">
            <CheckSquare className="w-4 h-4 text-blue-600" />
            <span>5. होमपेज सेक्शंस एवं डिस्प्ले फ़्लैग्स (HOMEPAGE SECTIONS & PLACEMENT FLAGS)</span>
          </div>

          <p className="text-xs text-slate-600 font-bold">
            चुनें कि एडमिन के अप्रूव/पब्लिश करने के बाद यह समाचार होमपेज के किन-किन सेक्शंस में दिखाई देगा:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
            <label className="flex items-center gap-2.5 cursor-pointer bg-white p-3 rounded-xl border border-slate-200 hover:border-red-300 transition shadow-2xs">
              <input
                type="checkbox"
                checked={isBreaking}
                onChange={(e) => setIsBreaking(e.target.checked)}
                className="w-4 h-4 text-red-600 rounded focus:ring-red-500 cursor-pointer"
              />
              <span className="text-xs font-black text-slate-900">🔴 ब्रेकिंग न्यूज़ (breakingNews)</span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer bg-white p-3 rounded-xl border border-slate-200 hover:border-amber-300 transition shadow-2xs">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500 cursor-pointer"
              />
              <span className="text-xs font-black text-slate-900">⭐ मुख्य समाचार (mainNews / heroNews)</span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer bg-white p-3 rounded-xl border border-slate-200 hover:border-blue-300 transition shadow-2xs">
              <input
                type="checkbox"
                checked={isTrending}
                onChange={(e) => setIsTrending(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500 cursor-pointer"
              />
              <span className="text-xs font-black text-slate-900">⚡ ट्रेंडिंग न्यूज़ (trendingNews)</span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer bg-slate-100 p-3 rounded-xl border border-slate-200 opacity-90 shadow-2xs">
              <input
                type="checkbox"
                checked={true}
                readOnly
                className="w-4 h-4 text-slate-600 rounded cursor-not-allowed"
              />
              <span className="text-xs font-black text-slate-800">🗂️ कैटेगरी अनुसार समाचार (categorySections)</span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer bg-slate-100 p-3 rounded-xl border border-slate-200 opacity-90 shadow-2xs">
              <input
                type="checkbox"
                checked={true}
                readOnly
                className="w-4 h-4 text-slate-600 rounded cursor-not-allowed"
              />
              <span className="text-xs font-black text-slate-800">🏛️ राज्य अनुसार समाचार (stateSections)</span>
            </label>

            <label className="flex items-center gap-2.5 cursor-pointer bg-white p-3 rounded-xl border border-slate-200 hover:border-emerald-300 transition shadow-2xs">
              <input
                type="checkbox"
                checked={allowComments}
                onChange={(e) => setAllowComments(e.target.checked)}
                className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
              />
              <span className="text-xs font-black text-slate-900">💬 टिप्पणियाँ (allowComments)</span>
            </label>
          </div>

          {/* Guidance Banner */}
          <div className="bg-blue-50/80 border border-blue-200 p-3 rounded-xl text-xs text-blue-900 font-semibold space-y-1">
            <p className="font-bold flex items-center gap-1.5 text-blue-800">
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              सेक्शन डिस्प्ले नियम (Section Display Rules):
            </p>
            <ul className="list-disc pl-4 space-y-0.5 text-[11px] text-blue-900/90 font-medium">
              <li>
                <strong>यदि कोई स्पेशल फ़्लैग (breaking / main / trending) चुना गया है:</strong> यह समाचार उस स्पेशल सेक्शन के साथ-साथ चुनी हुई <strong>कैटेगरी (`categorySections`)</strong> और <strong>राज्य (`stateSections`)</strong> में भी प्रदर्शित होगा।
              </li>
              <li>
                <strong>यदि ऊपर के 3 स्पेशल फ़्लैग नहीं चुने गए हैं:</strong> तो यह समाचार केवल अपनी चुनी हुई <strong>कैटेगरी (`categorySections`)</strong>, <strong>राज्य (`stateSections`)</strong> और <strong>ताज़ा ख़बरें (`latestNews`)</strong> में ही प्रदर्शित होगा।
              </li>
            </ul>
          </div>
        </div>

        {/* SECTION 6: 🔘 ACTIONS */}
        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSubmit('DRAFT')}
            className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold rounded-xl shadow-sm transition flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4 text-slate-500" />
            <span>ड्राफ्ट के रूप में सहेजें (Save Draft)</span>
          </button>

          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleSubmit('SUBMITTED')}
            className="px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-xl shadow-md transition flex items-center gap-2 cursor-pointer"
          >
            {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            <span>{isSubmitting ? 'सहेज रहे हैं...' : 'समीक्षा हेतु सबमिट करें (Submit News)'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};
