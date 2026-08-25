import React, { useState, useEffect } from 'react';
import { Film, Star, PlayCircle, ChevronRight, ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export const MovieSection: React.FC = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const movieReviews = [
    {
      title: 'स्त्री 2 (Stree 2 Movie Review): हंसी और डर का जबरदस्त कॉकटेल, श्रद्धा कपूर और राजकुमार राव की बेमिसाल अदाकारी',
      rating: '4.8/5',
      boxOffice: '₹550+ करोड़ रिकॉर्ड कलेक्शन',
      category: 'बॉलीवुड ब्लॉकबस्टर (Movie Review)',
      summary: 'अमर कौशिक के निर्देशन में बनी यह हॉरर-कॉमेडी दर्शकों का भरपूर मनोरंजन करती है। राजकुमार राव और पंकज त्रिपाठी की टाइमिंग शानदार है।',
      imageUrl: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800&auto=format&fit=crop&q=80',
    },
    {
      title: 'कल्कि 2898 ई. (Kalki 2898 AD): प्रभास और अमिताभ बच्चन की भव्य साई-फाई एक्शन फिल्म अब ओटीटी पर',
      rating: '4.5/5',
      boxOffice: 'वैश्विक बॉक्स ऑफिस ₹1000+ करोड़',
      category: 'ओटीटी प्रीमियर (OTT Release)',
      summary: 'नाग अश्विन द्वारा निर्देशित यह पौराणिक-साइंस फिक्शन सिनेमा भारतीय सिनेमा का नया मानक स्थापित करती है।',
      imageUrl: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=800&auto=format&fit=crop&q=80',
    },
    {
      title: 'पुष्पा 2 - द रूल (Pushpa 2 The Rule): अल्लू अर्जुन का खौफनाक स्वैग, 2026 का सबसे बड़ा सिनेमाई धमाका',
      rating: '4.9/5',
      boxOffice: 'एडवांस बुकिंग में इतिहास',
      category: 'पैन-इंडिया ब्लॉकबस्टर (Upcoming)',
      summary: 'सुकुमार के निर्देशन में पुष्पा और भंवर सिंह शेखावत के बीच महासंग्राम दर्शकों को झूमने पर मजबूर कर देगा।',
      imageUrl: 'https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800&auto=format&fit=crop&q=80',
    },
    {
      title: 'सिंघम अगेन (Singham Again): अजय देवगन और रोहित शेट्टी का पुलिस यूनिवर्स फिर से बड़े पर्दे पर तहलका मचाने को तैयार',
      rating: '4.6/5',
      boxOffice: 'दिवाली स्पेशल धमाका',
      category: 'एक्शन ड्रामा (Bollywood)',
      summary: 'अक्षय कुमार, रणवीर सिंह, दीपिका पादुकोण और करीना कपूर की महा-स्टारकास्ट के साथ धांसू एक्शन थ्रिलर।',
      imageUrl: 'https://images.unsplash.com/photo-1574267432553-4b4628081c31?w=800&auto=format&fit=crop&q=80',
    },
  ];

  // Auto-rotate movie card every 4 seconds at the exact same spot
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % movieReviews.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [movieReviews.length]);

  const currentMovie = movieReviews[activeIndex] || movieReviews[0];

  return (
    <section className="bg-white p-5 rounded-3xl border border-slate-200 shadow-md space-y-4 font-hindi">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b-2 border-[#cc0000]">
        <div className="flex items-center gap-2">
          <Film className="w-5 h-5 text-[#cc0000]" />
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 font-baloo tracking-tight">
            मनोरंजन एवं मूवी रिव्यू (Movies & Entertainment)
          </h2>
        </div>
        <span className="text-xs font-black text-[#cc0000] bg-red-50 px-3 py-1 rounded-full border border-red-100 animate-pulse">
          AUTO ROTATING
        </span>
      </div>

      {/* Single Feature Movie Card - Automatically Replaced at the Same Spot */}
      <div className="bg-[#FFF8F8] border border-red-100 rounded-3xl p-4 sm:p-5 transition-all duration-700 shadow-sm relative overflow-hidden">
        <div className="flex flex-col md:flex-row gap-5 items-center">
          {/* Left Poster Image */}
          <div className="w-full md:w-5/12 h-52 sm:h-60 rounded-2xl overflow-hidden relative shrink-0 shadow-md group cursor-pointer">
            <img
              src={currentMovie.imageUrl}
              alt={currentMovie.title}
              className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex items-center justify-center">
              <div className="w-12 h-12 rounded-full bg-[#cc0000] text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition">
                <PlayCircle className="w-7 h-7 fill-white text-[#cc0000]" />
              </div>
            </div>
            <span className="absolute bottom-2 left-2 bg-black/70 text-amber-300 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-amber-400/40">
              🔥 {currentMovie.boxOffice}
            </span>
          </div>

          {/* Right Content Details */}
          <div className="flex-1 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase text-[#cc0000] tracking-wider bg-red-100 px-3 py-0.5 rounded-full border border-red-200">
                {currentMovie.category}
              </span>
              <span className="text-amber-700 bg-amber-100 text-xs font-black px-3 py-0.5 rounded-full border border-amber-300 flex items-center gap-1 shadow-2xs">
                <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" /> {currentMovie.rating}
              </span>
            </div>

            <h3 className="text-lg sm:text-xl font-black text-slate-900 leading-snug font-baloo hover:text-[#cc0000] transition cursor-pointer">
              {currentMovie.title}
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-medium line-clamp-3">
              {currentMovie.summary}
            </p>

            <div className="pt-2">
              <button className="inline-flex items-center gap-2 bg-[#cc0000] hover:bg-red-700 text-white text-xs font-extrabold px-5 py-2 rounded-full transition shadow-md hover:scale-105">
                <span>पूरा रिव्यू पढ़ें</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Horizontal Movie Selection Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        {movieReviews.map((m, idx) => {
          const isActive = idx === activeIndex;

          return (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              className={`p-2 rounded-2xl border text-left transition duration-300 flex items-center gap-2 ${
                isActive
                  ? 'bg-[#cc0000] text-white border-[#cc0000] shadow-md scale-102 font-black'
                  : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-red-50 hover:border-red-200'
              }`}
            >
              <div className="w-8 h-8 rounded-xl overflow-hidden shrink-0 border border-white/40">
                <img src={m.imageUrl} alt={m.title} className="w-full h-full object-cover" />
              </div>
              <span className="text-[10px] font-extrabold line-clamp-1 truncate leading-tight">
                {m.title.split(':')[0]}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
};
