import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { weatherApi } from '../../api/weather.api';
import { PageLoader } from '../../components/common/PageLoader';
import { ErrorState } from '../../components/common/ErrorState';
import { SEOHead } from '../../components/common/SEOHead';
import { CloudSun, Wind, Droplets, MapPin } from 'lucide-react';

export const WeatherPage: React.FC = () => {
  const [selectedDistrict, setSelectedDistrict] = useState('lucknow');

  const { data: weatherResponse, isLoading, isError, refetch } = useQuery({
    queryKey: ['weatherDetail', selectedDistrict],
    queryFn: () => weatherApi.getWeather(selectedDistrict),
    staleTime: 1000 * 60 * 10,
  });

  const districtsList = [
    { name: 'लखनऊ', slug: 'lucknow' },
    { name: 'वाराणसी', slug: 'varanasi' },
    { name: 'प्रयागराज', slug: 'prayagraj' },
    { name: 'कानपुर', slug: 'kanpur' },
    { name: 'आगरा', slug: 'agra' },
    { name: 'नोएडा / गाजियाबाद', slug: 'noida' },
    { name: 'गोरखपुर', slug: 'gorakhpur' },
    { name: 'मेरठ', slug: 'meerut' },
  ];

  if (isLoading) return <PageLoader message="मौसम अपडेट लोड हो रहा है..." />;
  if (isError || !weatherResponse?.data) {
    return (
      <div className="max-w-4xl mx-auto py-12 font-hindi">
        <ErrorState title="मौसम की जानकारी उपलब्ध नहीं है" onRetry={refetch} />
      </div>
    );
  }

  const weather = weatherResponse.data;

  return (
    <div className="space-y-8 font-hindi max-w-5xl mx-auto">
      <SEOHead
        title="उत्तर प्रदेश मौसम अपडेट - Weather Forecast"
        description="उत्तर प्रदेश के सभी प्रमुख जिलों का ताज़ा तापमान एवं मौसम पूर्वानुमान।"
      />

      <div className="bg-gradient-to-br from-blue-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-blue-800 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-blue-800/80 pb-4">
          <div>
            <span className="text-xs font-extrabold text-blue-300 uppercase tracking-widest flex items-center gap-1.5 mb-1">
              <CloudSun className="w-4 h-4 text-amber-400" />
              लाइव मौसम अपडेट (Weather Forecast)
            </span>
            <h1 className="text-3xl sm:text-5xl font-black text-white flex items-center gap-2">
              <MapPin className="w-8 h-8 text-amber-400" />
              {weather.city || 'उत्तर प्रदेश'}
            </h1>
          </div>

          <div className="text-right">
            <span className="text-4xl sm:text-6xl font-black text-white">{weather.temperature}°C</span>
            <p className="text-sm font-bold text-blue-200 capitalize mt-1">
              {weather.condition || 'साफ मौसम'}
            </p>
          </div>
        </div>

        {/* District Switcher */}
        <div className="space-y-2">
          <span className="text-xs font-bold text-blue-200">जिला चुनें (Select District):</span>
          <div className="flex flex-wrap gap-2">
            {districtsList.map((d) => (
              <button
                key={d.slug}
                onClick={() => setSelectedDistrict(d.slug)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-black transition border ${
                  selectedDistrict === d.slug
                    ? 'bg-amber-500 text-white border-amber-500 shadow-md'
                    : 'bg-blue-950/60 text-blue-100 border-blue-800 hover:border-amber-400'
                }`}
              >
                {d.name}
              </button>
            ))}
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
          {weather.humidity !== undefined && (
            <div className="bg-blue-950/50 p-4 rounded-2xl border border-blue-800/50 flex items-center gap-3">
              <Droplets className="w-8 h-8 text-blue-400" />
              <div>
                <span className="block text-xs font-semibold text-blue-300">आर्द्रता (Humidity)</span>
                <span className="text-lg font-black text-white">{weather.humidity}%</span>
              </div>
            </div>
          )}

          {weather.windSpeed !== undefined && (
            <div className="bg-blue-950/50 p-4 rounded-2xl border border-blue-800/50 flex items-center gap-3">
              <Wind className="w-8 h-8 text-blue-400" />
              <div>
                <span className="block text-xs font-semibold text-blue-300">हवा की गति (Wind)</span>
                <span className="text-lg font-black text-white">{weather.windSpeed} km/h</span>
              </div>
            </div>
          )}

          <div className="bg-blue-950/50 p-4 rounded-2xl border border-blue-800/50 flex items-center gap-3">
            <CloudSun className="w-8 h-8 text-amber-400" />
            <div>
              <span className="block text-xs font-semibold text-blue-300">मौसम स्थिति</span>
              <span className="text-sm font-black text-white capitalize">{weather.condition || 'साफ'}</span>
            </div>
          </div>
        </div>

        {/* Forecast Days */}
        {weather.forecast && weather.forecast.length > 0 && (
          <div className="pt-4 border-t border-blue-800/80 space-y-3">
            <h3 className="text-base font-black text-white">आगामी दिनों का मौसम पूर्वानुमान</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {weather.forecast.map((f, idx) => (
                <div key={idx} className="bg-blue-950/80 p-3.5 rounded-xl border border-blue-800 text-center space-y-1">
                  <span className="block text-xs font-bold text-blue-200">{f.day}</span>
                  <span className="block text-xl font-black text-white">{f.temp}°C</span>
                  <span className="block text-[11px] text-blue-300 capitalize">{f.condition}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
