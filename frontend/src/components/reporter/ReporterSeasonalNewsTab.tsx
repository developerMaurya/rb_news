import React, { useState } from 'react';
import { CloudSun, Sun, Umbrella, Wheat, Flame, Send } from 'lucide-react';
import { newsApi } from '../../api/news.api';
import { toast } from '../../stores/toastStore';

interface SeasonalNewsTabProps {
  onSuccess: () => void;
}

export const ReporterSeasonalNewsTab: React.FC<SeasonalNewsTabProps> = ({ onSuccess }) => {

  const [seasonCategory, setSeasonCategory] = useState<'FESTIVAL' | 'WEATHER' | 'AGRICULTURE' | 'LOCAL_EVENT'>('FESTIVAL');
  const [headline, setHeadline] = useState('');
  const [place, setPlace] = useState('वाराणसी');
  const [details, setDetails] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const presets = [
    {
      id: 'FESTIVAL',
      title: 'त्यौहार व सांस्कृतिक अपडेट्स',
      icon: Flame,
      color: 'from-amber-500 to-orange-600',
      badge: 'सांस्कृतिक महोत्सव',
      placeholder: 'जैसे: काशी विश्वनाथ मंदिर में देव दीपावली की भव्य तैयारियां शुरू...'
    },
    {
      id: 'WEATHER',
      title: 'मौसम व आपदा चेतावनियां',
      icon: Umbrella,
      color: 'from-blue-500 to-cyan-600',
      badge: 'मौसम बुलेटिन',
      placeholder: 'जैसे: वाराणसी व आसपास के जिलों में अगले 24 घंटे भारी बारिश का रेड अलर्ट...'
    },
    {
      id: 'AGRICULTURE',
      title: 'कृषि व फसल संवाद',
      icon: Wheat,
      color: 'from-emerald-500 to-teal-600',
      badge: 'किसान संवाद',
      placeholder: 'जैसे: धान की फसल के लिए मौसम अनुकूल, कृषि विशेषज्ञों ने दी सलाह...'
    },
    {
      id: 'LOCAL_EVENT',
      title: 'स्थानीय सीज़नल आयोजन',
      icon: Sun,
      color: 'from-indigo-500 to-purple-600',
      badge: 'स्थानीय मेला व उत्सव',
      placeholder: 'जैसे: गंगा किनारे वार्षिक सांस्कृतिक महोत्सव का रंगारंग शुभारंभ...'
    },
  ];

  const currentPreset = presets.find((p) => p.id === seasonCategory) || presets[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!headline || !details) {
      toast.error('कृपया शीर्षक एवं विस्तृत विवरण दर्ज करें।');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload: any = {
        title: headline,
        titleHindi: headline,
        subject: currentPreset.title,
        shortDescription: details.substring(0, 150) + '...',
        content: details,
        place: place,
        imageUrl: imageUrl || 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=800&auto=format&fit=crop&q=80',
        status: 'SUBMITTED',
        isBreaking: seasonCategory === 'WEATHER',
      };

      const res = await newsApi.createNews(payload);
      if (res.success) {
        toast.success('सीज़नल खबर सफलतापूर्वक सबमिट कर दी गई!');
        setHeadline('');
        setDetails('');
        setImageUrl('');
        onSuccess();
      }
    } catch (err: any) {
      toast.error(err.message || 'सबमिशन में त्रुटि आई।');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-900 via-orange-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-sm space-y-3">
        <div className="flex items-center gap-2 text-xs font-black text-amber-400 uppercase tracking-widest">
          <CloudSun className="w-4 h-4" />
          विशेष सीज़नल व त्यौहार रिपोर्टिंग (Seasonal & Festival Hub)
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-white font-baloo">
          सीज़नल ख़बरें, मौसम अलर्ट एवं त्यौहार संवाद
        </h2>
        <p className="text-xs text-slate-300 font-medium max-w-2xl">
          अपने क्षेत्र के त्यौहारों, मौसम अलर्ट, कृषि संवाद एवं स्थानीय सीज़नल आयोजनों की तुरंत खबर दर्ज करें।
        </p>
      </div>

      {/* Preset Category Selector Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {presets.map((preset) => {
          const Icon = preset.icon;
          const isSelected = seasonCategory === preset.id;

          return (
            <div
              key={preset.id}
              onClick={() => setSeasonCategory(preset.id as any)}
              className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col justify-between space-y-3 ${
                isSelected
                  ? 'bg-white border-amber-500 shadow-md ring-2 ring-amber-500/20'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`p-2.5 rounded-xl text-white bg-gradient-to-r ${preset.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] font-black uppercase text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                  {preset.badge}
                </span>
              </div>
              <h3 className="text-xs font-extrabold text-slate-900 font-baloo leading-snug">
                {preset.title}
              </h3>
            </div>
          );
        })}
      </div>

      {/* Quick Submission Form */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
          <h3 className="text-base font-black text-slate-900 font-baloo">
            {currentPreset.title} फॉर्म दर्ज करें
          </h3>
          <span className="text-xs font-bold text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
            {currentPreset.badge}
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs font-bold">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-slate-700 font-extrabold mb-1">खबर का शीर्षक (Headline) *</label>
              <input
                type="text"
                required
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder={currentPreset.placeholder}
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition"
              />
            </div>

            <div>
              <label className="block text-slate-700 font-extrabold mb-1">स्थान (Place)</label>
              <input
                type="text"
                value={place}
                onChange={(e) => setPlace(e.target.value)}
                placeholder="जैसे: वाराणसी"
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-extrabold mb-1">फोटो लिंक (Image URL)</label>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://images.unsplash.com/photo..."
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-extrabold mb-1">विस्तृत रिपोर्ट (Full Report) *</label>
            <textarea
              rows={6}
              required
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="यहाँ त्यौहार, मौसम अथवा स्थानीय आयोजन का पूरा विवरण दर्ज करें..."
              className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white transition"
            />
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-white font-black text-xs px-6 py-3 rounded-2xl shadow-md transition flex items-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{isSubmitting ? 'सबमिट हो रहा है...' : 'सीज़नल खबर सबमिट करें (Submit News)'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
