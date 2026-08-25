import React, { useState } from 'react';
import { HoroscopeItem } from '../../types';
import { Sparkles, Calendar, Zap } from 'lucide-react';

export interface HoroscopeWidgetProps {
  items?: HoroscopeItem[];
}

export const HoroscopeWidget: React.FC<HoroscopeWidgetProps> = ({ items = [] }) => {
  const [selectedSign, setSelectedSign] = useState<string | null>(null);

  // 12 Standard Zodiac Signs with Symbols & Hindi Names
  const zodiacList = [
    { sign: 'Aries', hindiSign: 'मेष', symbol: '♈' },
    { sign: 'Taurus', hindiSign: 'वृष', symbol: '♉' },
    { sign: 'Gemini', hindiSign: 'मिथुन', symbol: '♊' },
    { sign: 'Cancer', hindiSign: 'कर्क', symbol: '♋' },
    { sign: 'Leo', hindiSign: 'सिंह', symbol: '♌' },
    { sign: 'Virgo', hindiSign: 'कन्या', symbol: '♍' },
    { sign: 'Libra', hindiSign: 'तुला', symbol: '♎' },
    { sign: 'Scorpio', hindiSign: 'वृश्चिक', symbol: '♏' },
    { sign: 'Sagittarius', hindiSign: 'धनु', symbol: '♐' },
    { sign: 'Capricorn', hindiSign: 'मकर', symbol: '♑' },
    { sign: 'Aquarius', hindiSign: 'कुंभ', symbol: '♒' },
    { sign: 'Pisces', hindiSign: 'मीन', symbol: '♓' },
  ];

  const getSignStr = (i: HoroscopeItem) => i.sign || i.zodiacSign || i.hindiSign || '';
  const activeItem = items.find((i) => getSignStr(i).toLowerCase().includes((selectedSign || 'aries').toLowerCase())) || items[0] || {
    sign: 'Aries',
    hindiSign: 'मेष',
    prediction: 'आज का दिन ऊर्जा और उत्साह से भरा रहेगा। कार्यक्षेत्र में नए अवसर प्राप्त होंगे। परिवार में सौहार्द बना रहेगा।',
    luckRating: 4,
  };

  const currentZodiacObj = zodiacList.find((z) => z.sign.toLowerCase() === (selectedSign || 'aries').toLowerCase()) || zodiacList[0];

  return (
    <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-md space-y-4 font-hindi">
      {/* Header Matching Target Screenshot */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <span className="text-[#cc0000] text-xl font-black">!</span>
          <Sparkles className="w-4 h-4 text-purple-600 animate-pulse" />
          <h3 className="text-base sm:text-lg font-black text-slate-900 font-baloo tracking-tight">
            राशिफल — Today's Horoscope
          </h3>
        </div>
      </div>

      {/* 12 Zodiac Signs Grid (6x2 layout) Matching Target Screenshot */}
      <div className="grid grid-cols-6 gap-1.5 bg-slate-50 p-2 rounded-2xl border border-slate-100">
        {zodiacList.map((z) => {
          const isSelected = (selectedSign || 'aries').toLowerCase() === z.sign.toLowerCase();

          return (
            <button
              key={z.sign}
              onClick={() => setSelectedSign(z.sign)}
              className={`flex flex-col items-center justify-center p-1.5 rounded-xl transition duration-200 border ${
                isSelected
                  ? 'bg-purple-600 text-white border-purple-600 shadow-md scale-105 z-10'
                  : 'bg-white text-purple-900 border-slate-200 hover:bg-purple-50 hover:border-purple-300'
              }`}
            >
              <span className="text-base leading-none font-bold mb-0.5">{z.symbol}</span>
              <span className="text-[10px] font-black tracking-tight">{z.hindiSign}</span>
            </button>
          );
        })}
      </div>

      {/* Selected Zodiac Sign Card Matching Target Screenshot */}
      <div className="bg-[#FAF9FF] p-4 rounded-2xl border border-purple-100/80 shadow-2xs space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center text-lg font-bold shadow-xs">
              {currentZodiacObj.symbol}
            </div>
            <div>
              <h4 className="text-sm font-black text-purple-950 font-baloo">
                {currentZodiacObj.hindiSign} {currentZodiacObj.sign}
              </h4>
              <span className="text-[10px] font-bold text-slate-400">
                {new Date().toLocaleDateString('hi-IN')}
              </span>
            </div>
          </div>

          <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-700 text-[10px] font-black px-2.5 py-1 rounded-full border border-purple-200">
            <Zap className="w-3 h-3 fill-purple-600" /> ऊर्जावान
          </span>
        </div>

        {/* Stars Rating */}
        <div className="flex items-center gap-1 text-xs text-amber-500 font-bold">
          {'★'.repeat(activeItem.luckRating || 4)}
          {'☆'.repeat(5 - (activeItem.luckRating || 4))}
          <span className="text-[10px] font-extrabold text-slate-500 ml-1">
            {activeItem.luckRating || 4}/5
          </span>
        </div>

        {/* Prediction Text */}
        <p className="text-xs text-slate-700 leading-relaxed font-medium">
          {activeItem.prediction}
        </p>
      </div>
    </div>
  );
};
