import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { horoscopeApi } from '../../api/horoscope.api';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { formatHindiDate } from '../../utils/dateFormatter';
import { Sparkles, Calendar, Star } from 'lucide-react';

export const HoroscopePage: React.FC = () => {
  const { sign: paramSign } = useParams<{ sign?: string }>();
  const navigate = useNavigate();

  const activeSign = paramSign || 'aries';

  const { data: listResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['horoscopeList'],
    queryFn: () => horoscopeApi.getHoroscope(),
    staleTime: 1000 * 60 * 15,
  });

  const zodiacSigns = [
    { nameHindi: 'मेष', slug: 'aries', symbol: '♈' },
    { nameHindi: 'वृषभ', slug: 'taurus', symbol: '♉' },
    { nameHindi: 'मिथुन', slug: 'gemini', symbol: '♊' },
    { nameHindi: 'कर्क', slug: 'cancer', symbol: '♋' },
    { nameHindi: 'सिंह', slug: 'leo', symbol: '♌' },
    { nameHindi: 'कन्या', slug: 'virgo', symbol: '♍' },
    { nameHindi: 'तुला', slug: 'libra', symbol: '♎' },
    { nameHindi: 'वृश्चिक', slug: 'scorpio', symbol: '♏' },
    { nameHindi: 'धनु', slug: 'sagittarius', symbol: '♐' },
    { nameHindi: 'मकर', slug: 'capricorn', symbol: '♑' },
    { nameHindi: 'कुंभ', slug: 'aquarius', symbol: '♒' },
    { nameHindi: 'मीन', slug: 'pisces', symbol: '♓' },
  ];

  if (isLoading) return <PageLoader message="आज का राशिफल लोड हो रहा है..." />;
  if (isError || !listResponse?.data) {
    return (
      <div className="max-w-4xl mx-auto py-12 font-hindi">
        <ErrorState title="राशिफल उपलब्ध नहीं है" onRetry={refetch} />
      </div>
    );
  }

  const horoscopeList = listResponse.data || [];
  const currentHoroscope =
    horoscopeList.find((h) => h.sign?.toLowerCase() === activeSign.toLowerCase()) || horoscopeList[0];

  const currentZodiac = zodiacSigns.find((z) => z.slug === activeSign) || zodiacSigns[0];

  return (
    <div className="space-y-8 font-hindi max-w-5xl mx-auto">
      <SEOHead
        title="आज का राशिफल - Daily Horoscope"
        description="जन संवाद पर पढ़ें 12 राशियों का आज का सटीक राशिफल और भाग्यफल।"
      />

      <div className="bg-gradient-to-r from-amber-700 via-slate-900 to-amber-950 text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-amber-800 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-amber-800/80 pb-4">
          <div>
            <span className="text-xs font-extrabold text-amber-300 uppercase tracking-widest flex items-center gap-1.5 mb-1">
              <Sparkles className="w-4 h-4 text-amber-400" />
              दैनिक ज्योतिष एवं भविष्यफल
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-white">
              आज का राशिफल (Daily Horoscope)
            </h1>
          </div>

          <span className="text-xs font-semibold text-amber-200 bg-amber-950/80 px-4 py-2 rounded-full border border-amber-800 flex items-center gap-1.5">
            <Calendar className="w-4 h-4 text-amber-400" />
            {formatHindiDate(currentHoroscope?.date || new Date())}
          </span>
        </div>

        {/* 12 Zodiac Sign Selector Grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
          {zodiacSigns.map((z) => {
            const isSelected = activeSign.toLowerCase() === z.slug;
            return (
              <button
                key={z.slug}
                onClick={() => navigate(`/horoscope/${z.slug}`)}
                className={`p-3 rounded-2xl text-center transition flex flex-col items-center justify-center gap-1 border ${
                  isSelected
                    ? 'bg-amber-500 text-white border-amber-400 shadow-md scale-105'
                    : 'bg-amber-950/40 text-amber-100 border-amber-800/60 hover:border-amber-500 hover:bg-amber-950/80'
                }`}
              >
                <span className="text-2xl">{z.symbol}</span>
                <span className="text-xs font-black">{z.nameHindi}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Horoscope Detail Box */}
      {currentHoroscope && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-amber-200 shadow-md space-y-4">
          <div className="flex items-center justify-between border-b border-amber-100 pb-3">
            <div className="flex items-center gap-3">
              <span className="text-4xl">{currentZodiac.symbol}</span>
              <div>
                <h2 className="text-2xl font-black text-amber-950">
                  {currentZodiac.nameHindi} राशि राशिफल
                </h2>
                <span className="text-xs font-semibold text-slate-500 capitalize">
                  Zodiac: {currentZodiac.slug}
                </span>
              </div>
            </div>

            {currentHoroscope.luckRating && (
              <div className="text-right">
                <span className="block text-xs font-bold text-amber-800">भाग्य सितारे:</span>
                <div className="flex items-center gap-0.5 text-amber-500">
                  {Array.from({ length: currentHoroscope.luckRating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <p className="text-base sm:text-lg text-slate-800 font-medium leading-relaxed">
              {currentHoroscope.prediction}
            </p>

            {currentHoroscope.luckyColor && (
              <div className="inline-flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-lg text-xs font-bold text-amber-900 border border-amber-200">
                <span>शुभ रंग: {currentHoroscope.luckyColor}</span>
              </div>
            )}

            {currentHoroscope.luckyNumber && (
              <div className="inline-flex items-center gap-2 bg-amber-50 px-3 py-1.5 rounded-lg text-xs font-bold text-amber-900 border border-amber-200 ml-2">
                <span>शुभ अंक: {currentHoroscope.luckyNumber}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
