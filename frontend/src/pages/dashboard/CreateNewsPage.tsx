import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { categoryApi } from '../../api/category.api';
import { newsApi } from '../../api/news.api';
import { mediaApi } from '../../api/media.api';
import { toast } from '../../stores/toastStore';
import { Send, Image as ImageIcon, Video, MapPin, Tag, FileText, ArrowLeft, Upload, Star, Sparkles, Loader2 } from 'lucide-react';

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

export const CreateNewsPage: React.FC = () => {
  const navigate = useNavigate();
  const [headline, setHeadline] = useState('');
  const [subject, setSubject] = useState('');
  const [stateName, setStateName] = useState('');
  const [district, setDistrict] = useState('');
  const [tehsil, setTehsil] = useState('');
  const [place, setPlace] = useState('');
  const [address, setAddress] = useState('');
  const [category, setCategory] = useState('');
  const [subCategory, setSubCategory] = useState('');
  const [content, setContent] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [youtubeVideoUrl, setYoutubeVideoUrl] = useState('');
  const [isFeaturedHero, setIsFeaturedHero] = useState(false);
  const [isBreaking, setIsBreaking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const { data: categoryData } = useQuery({
    queryKey: ['categoriesForReporter'],
    queryFn: () => categoryApi.getCategories(),
  });

  const categories = categoryData?.data || [];

  const handleImageFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploadingImage(true);

      // Read file as Base64 for instant preview & direct API upload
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
            toast.success('सिस्टम फ़ाइल से फोटो सफलतापूर्वक अपलोड हो गई!');
          } else {
            setImageUrl(base64String);
            toast.info('फोटो प्रीव्यू अपलोड हो गया है।');
          }
        } catch {
          setImageUrl(base64String);
          toast.success('फोटो लोड हो गई है।');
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!headline || !content || !category) {
      toast.error('कृपया शीर्षक, श्रेणी और समाचार सामग्री पूरी भरें।');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: any = {
        title: headline,
        titleHindi: headline,
        subject: subject || 'संवाद अपडेट',
        shortDescription: content.substring(0, 180) + '...',
        content: content,
        category: category,
        subCategory: subCategory || null,
        state: stateName,
        district: district,
        tehsil: tehsil,
        place: place || district || stateName,
        address: address,
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1200',
        featuredImage: imageUrl || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=1200',
        youtubeVideoUrl: youtubeVideoUrl,
        isFeatured: isFeaturedHero,
        isBreaking: isBreaking,
        status: 'SUBMITTED',
      };

      const res = await newsApi.createNews(payload);
      if (res.success) {
        toast.success('आपकी खबर सब-एडमिन की समीक्षा लिस्ट में भेज दी गई है!');
        navigate('/dashboard/reporter');
      }
    } catch (err: any) {
      toast.error(err.message || 'सबमिशन विफल रहा।');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 font-hindi py-6 px-4">
      <button
        onClick={() => navigate('/dashboard/reporter')}
        className="flex items-center gap-1 text-xs font-black text-slate-600 hover:text-red-600 transition"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>रिपोर्टर डैशबोर्ड पर वापस जाएं</span>
      </button>

      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-md space-y-6">
        <div className="border-b-2 border-red-600 pb-3 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900 font-baloo flex items-center gap-2">
              🎤 नई खबर दर्ज करें (Create Reporter News)
            </h1>
            <p className="text-xs text-slate-500 font-medium mt-1">
              राज्य, ज़िला, तहसील, श्रेणी, हीरो न्यूज़ व सिस्टम फोटो पिकर से खबर दर्ज करें।
            </p>
          </div>
          <span className="bg-red-50 text-red-600 text-xs font-black px-3 py-1 rounded-full border border-red-200">
            Form Mode: Direct Input & FreeText
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 text-xs font-bold">
          {/* Headline & Subject */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-extrabold mb-1">समाचार शीर्षक / हेडिंग (Headline) *</label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="जैसे: स्मार्ट सिटी परियोजना के विकास कार्यों की ताज़ा समीक्षा..."
                required
                className="w-full p-3.5 rounded-2xl border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-red-600 font-bold"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-extrabold mb-1">विषय (Subject / Tagline)</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="जैसे: विकास कार्य व नागरिक सुविधाएं"
                className="w-full p-3.5 rounded-2xl border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-red-600 font-bold"
              />
            </div>
          </div>

          {/* Category & SubCategory */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50/70 p-4 rounded-2xl border border-slate-200">
            <div>
              <label className="block text-slate-700 font-extrabold mb-1">मुख्य श्रेणी (Category from DB) *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="w-full p-3.5 rounded-2xl border border-slate-200 text-slate-900 text-xs bg-white focus:outline-none focus:border-red-600 font-bold"
              >
                <option value="">-- मुख्य श्रेणी चुनें --</option>
                {categories.map((cat: any) => (
                  <option key={cat._id || cat.id} value={cat._id || cat.id}>
                    {cat.nameHindi || cat.name} ({cat.slug})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-700 font-extrabold mb-1">उप-श्रेणी (Sub-Category)</label>
              <input
                type="text"
                value={subCategory}
                onChange={(e) => setSubCategory(e.target.value)}
                placeholder="उप-श्रेणी दर्ज करें (जैसे: राजनीति, बजट...)"
                className="w-full p-3.5 rounded-2xl border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-red-600 font-bold"
              />
            </div>
          </div>

          {/* Location Fields: State, District, Tehsil, Place, Address */}
          <div className="bg-red-50/40 p-5 rounded-2xl border border-red-100 space-y-4">
            <div className="flex items-center justify-between border-b border-red-100 pb-2">
              <label className="text-red-900 font-black text-sm flex items-center gap-1.5 font-baloo">
                <MapPin className="w-4 h-4 text-red-600" />
                लोकेशन विवरण (STATE, DISTRICT, TEHSIL, PLACE)
              </label>
              <span className="text-[10px] text-red-600 font-bold bg-white px-2 py-0.5 rounded-md border border-red-200">
                साधारण टेक्स्ट फ़ील्ड (Type directly into text fields)
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-700 font-extrabold mb-1">राज्य (State)</label>
                <input
                  type="text"
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  placeholder="राज्य का नाम (जैसे: उत्तर प्रदेश)"
                  className="w-full p-3 rounded-xl border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-red-600 bg-white font-bold"
                />
                <select
                  onChange={(e) => e.target.value && setStateName(e.target.value.split(' ')[0])}
                  className="w-full mt-1.5 p-1.5 rounded-lg border border-slate-200 text-[11px] text-slate-600 bg-white font-medium"
                >
                  <option value="">-- या राज्य लिस्ट से चुनें --</option>
                  {INDIA_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">ज़िला (District)</label>
                <input
                  type="text"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder="ज़िला दर्ज करें (जैसे: वाराणसी)"
                  className="w-full p-3 rounded-xl border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-red-600 bg-white font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">तहसील / शहर (Tehsil / City)</label>
                <input
                  type="text"
                  value={tehsil}
                  onChange={(e) => setTehsil(e.target.value)}
                  placeholder="तहसील दर्ज करें (जैसे: पिंडरा)"
                  className="w-full p-3 rounded-xl border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-red-600 bg-white font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-700 font-extrabold mb-1">स्थान नाम (Place Name)</label>
                <input
                  type="text"
                  value={place}
                  onChange={(e) => setPlace(e.target.value)}
                  placeholder="विशेष स्थान (जैसे: लंका चौराहा, वाराणसी)"
                  className="w-full p-3 rounded-xl border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-red-600 bg-white font-bold"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1">विस्तृत पता (Full Address)</label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="विस्तृत पता लिखें (जैसे: डाकबंगला चौराहा, पटना, बिहार)"
                  className="w-full p-3 rounded-xl border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-red-600 bg-white font-bold"
                />
              </div>
            </div>
          </div>

          {/* System Image Picker & Video Link */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 font-extrabold mb-1 flex items-center gap-1">
                  <ImageIcon className="w-4 h-4 text-red-600" />
                  मुख्य फोटो लिंक (Featured Image URL)
                </label>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/photo..."
                    className="flex-1 p-3 rounded-xl border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-red-600 bg-white font-bold"
                  />

                  <label className="bg-red-600 hover:bg-red-700 text-white font-black px-3.5 py-3 rounded-xl cursor-pointer transition flex items-center gap-1.5 text-xs shrink-0 shadow-sm">
                    {isUploadingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
                    <span>{isUploadingImage ? 'अपलोड...' : 'फोटो चुनें'}</span>
                    <input type="file" accept="image/*" onChange={handleImageFileChange} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-extrabold mb-1 flex items-center gap-1">
                  <Video className="w-4 h-4 text-red-600" />
                  यूट्यूब वीडियो लिंक (YouTube Video URL)
                </label>
                <input
                  type="text"
                  value={youtubeVideoUrl}
                  onChange={(e) => setYoutubeVideoUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full p-3 rounded-xl border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-red-600 bg-white font-bold"
                />
              </div>
            </div>

            {imageUrl && (
              <div className="relative w-full h-44 rounded-2xl overflow-hidden border border-slate-300 shadow-inner">
                <img src={imageUrl} alt="News Preview" className="w-full h-full object-cover" />
                <span className="absolute top-2 left-2 bg-slate-900/85 text-white text-[10px] font-bold px-3 py-1 rounded-lg border border-slate-700">
                  📷 सिस्टम अपलोड फोटो प्रीव्यू (Live Selected Image Preview)
                </span>
              </div>
            )}
          </div>

          {/* Flags & Special Toggles */}
          <div className="flex flex-wrap items-center gap-4 bg-amber-50/50 p-4 rounded-2xl border border-amber-200">
            <label className="flex items-center gap-2 cursor-pointer bg-amber-100/70 border border-amber-300 px-4 py-2.5 rounded-xl hover:bg-amber-200 transition">
              <input
                type="checkbox"
                checked={isFeaturedHero}
                onChange={(e) => setIsFeaturedHero(e.target.checked)}
                className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
              />
              <Sparkles className="w-4 h-4 text-amber-600" />
              <span className="text-xs font-black text-amber-950">हीरो न्यूज़ (Hero Top Banner)</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer bg-red-100/70 border border-red-300 px-4 py-2.5 rounded-xl hover:bg-red-200 transition">
              <input
                type="checkbox"
                checked={isBreaking}
                onChange={(e) => setIsBreaking(e.target.checked)}
                className="w-4 h-4 text-red-600 rounded focus:ring-red-500"
              />
              <span className="text-xs font-black text-red-950">ब्रेकिंग न्यूज़ (Breaking News)</span>
            </label>
          </div>

          {/* Main Content Text Area */}
          <div>
            <label className="block text-slate-700 font-extrabold mb-1">समाचार विस्तृत विवरण (Full News Content) *</label>
            <textarea
              rows={8}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="यहाँ अपनी खबर का पूरा विवरण विस्तार से दर्ज करें..."
              required
              className="w-full p-3.5 rounded-2xl border border-slate-200 text-slate-900 text-xs focus:outline-none focus:border-red-600 font-bold"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-red-600 hover:bg-red-700 text-white font-black text-sm py-4 rounded-2xl transition shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            <Send className="w-4 h-4" />
            <span>{isSubmitting ? 'सबमिट हो रहा है...' : 'सब-एडमिन समीक्षा के लिए सबमिट करें (Submit News)'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
