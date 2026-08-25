import React, { useState } from 'react';
import { Wind, ShieldAlert, Activity, MapPin, Gauge } from 'lucide-react';

export const AirQualityControllerWidget: React.FC = () => {
  const [selectedCity, setSelectedCity] = useState('varanasi');

  const cityPollutionData: Record<string, {
    cityName: string;
    aqi: number;
    status: string;
    color: string;
    borderColor: string;
    bgColor: string;
    pm25: number;
    pm10: number;
    no2: number;
    o3: number;
    co: number;
    advisory: string;
  }> = {
    varanasi: {
      cityName: 'वाराणसी (Varanasi)',
      aqi: 128,
      status: 'सामान्य (Moderate)',
      color: 'bg-amber-500 text-white',
      borderColor: 'border-amber-200',
      bgColor: 'bg-amber-50/50',
      pm25: 52,
      pm10: 98,
      no2: 32,
      o3: 41,
      co: 0.9,
      advisory: 'संवेदनशील व्यक्तियों को बाहर लंबे समय तक भारी व्यायाम से बचना चाहिए।',
    },
    lucknow: {
      cityName: 'लखनऊ (Lucknow)',
      aqi: 154,
      status: 'मध्यम (Unhealthy)',
      color: 'bg-orange-500 text-white',
      borderColor: 'border-orange-200',
      bgColor: 'bg-orange-50/50',
      pm25: 68,
      pm10: 124,
      no2: 44,
      o3: 52,
      co: 1.2,
      advisory: 'मास्क का उपयोग करें एवं सुबह की सैर स्वच्छ हवा वाले पार्क में करें।',
    },
    kanpur: {
      cityName: 'कानपुर (Kanpur)',
      aqi: 172,
      status: 'खराब (Unhealthy)',
      color: 'bg-red-500 text-white',
      borderColor: 'border-red-200',
      bgColor: 'bg-red-50/50',
      pm25: 84,
      pm10: 148,
      no2: 56,
      o3: 61,
      co: 1.5,
      advisory: 'बाहर निकलते समय N95 मास्क पहनें, बच्चों और बुजुर्गों का विशेष ध्यान रखें।',
    },
    delhi: {
      cityName: 'दिल्ली NCR (Delhi NCR)',
      aqi: 245,
      status: 'अति खराब (Very Poor)',
      color: 'bg-purple-600 text-white',
      borderColor: 'border-purple-200',
      bgColor: 'bg-purple-50/50',
      pm25: 142,
      pm10: 230,
      no2: 78,
      o3: 88,
      co: 2.1,
      advisory: 'अत्यधिक प्रदूषण! अनावश्यक बाहरी गतिविधियों से बचें, एयर प्यूरीफायर चालू रखें।',
    },
    prayagraj: {
      cityName: 'प्रयागराज (Prayagraj)',
      aqi: 94,
      status: 'उत्तम (Good)',
      color: 'bg-emerald-600 text-white',
      borderColor: 'border-emerald-200',
      bgColor: 'bg-emerald-50/50',
      pm25: 38,
      pm10: 72,
      no2: 24,
      o3: 31,
      co: 0.6,
      advisory: 'वायु गुणवत्ता उत्तम है, बाहरी गतिविधियां और खेलकूद पूरी तरह सुरक्षित हैं।',
    },
  };

  const currentData = cityPollutionData[selectedCity] || cityPollutionData.varanasi;

  return (
    <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-md space-y-4 font-hindi">
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b-2 border-[#cc0000]">
        <div className="flex items-center gap-2">
          <Wind className="w-5 h-5 text-blue-600 animate-pulse" />
          <h3 className="text-base font-black text-slate-900 font-baloo tracking-tight">
            वायु गुणवत्ता व प्रदूषण नियंत्रक (Air Quality Monitor)
          </h3>
        </div>
        <span className="text-[10px] font-black text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-100 flex items-center gap-1">
          <Activity className="w-3 h-3 text-blue-600" />
          <span>LIVE CPCB</span>
        </span>
      </div>

      {/* City Switcher Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
        {Object.entries(cityPollutionData).map(([key, data]) => (
          <button
            key={key}
            onClick={() => setSelectedCity(key)}
            className={`px-3 py-1 text-[11px] font-black rounded-full transition shrink-0 border whitespace-nowrap ${
              selectedCity === key
                ? 'bg-blue-600 text-white border-blue-600 shadow-2xs'
                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-blue-50 hover:text-blue-600'
            }`}
          >
            📍 {data.cityName.split(' ')[0]}
          </button>
        ))}
      </div>

      {/* AQI Main Monitor Card */}
      <div className={`p-4 rounded-2xl border ${currentData.borderColor} ${currentData.bgColor} space-y-3 transition duration-300`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 text-slate-600" />
            <span className="text-xs font-black text-slate-800">{currentData.cityName}</span>
          </div>
          <span className={`text-[10px] font-black px-3 py-0.5 rounded-full ${currentData.color}`}>
            {currentData.aqi} AQI — {currentData.status}
          </span>
        </div>

        {/* Detailed Pollutants Breakdown Grid */}
        <div className="grid grid-cols-3 gap-2 text-center pt-1">
          <div className="bg-white/90 p-2 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-[10px] font-bold text-slate-500 block">PM2.5</span>
            <span className="text-xs font-black text-slate-900">{currentData.pm25} <span className="text-[9px] text-slate-400">µg/m³</span></span>
          </div>
          <div className="bg-white/90 p-2 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-[10px] font-bold text-slate-500 block">PM10</span>
            <span className="text-xs font-black text-slate-900">{currentData.pm10} <span className="text-[9px] text-slate-400">µg/m³</span></span>
          </div>
          <div className="bg-white/90 p-2 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-[10px] font-bold text-slate-500 block">NO2</span>
            <span className="text-xs font-black text-slate-900">{currentData.no2} <span className="text-[9px] text-slate-400">ppb</span></span>
          </div>
        </div>

        {/* Advisory / Protection Tip */}
        <div className="flex items-start gap-2 pt-1 border-t border-slate-200/80 text-[11px] text-slate-700 font-medium leading-snug">
          <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
          <span>{currentData.advisory}</span>
        </div>
      </div>
    </div>
  );
};
