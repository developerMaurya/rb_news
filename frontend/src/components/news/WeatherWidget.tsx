import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { weatherApi } from '../../api/weather.api';
import { WeatherData } from '../../types';
import { CloudSun, Wind, Droplets, Sun, CloudRain, Thermometer } from 'lucide-react';

export interface WeatherWidgetProps {
  weather?: WeatherData | null;
}

export const WeatherWidget: React.FC<WeatherWidgetProps> = ({ weather: propWeather }) => {
  const [selectedCity, setSelectedCity] = useState(() => {
    const saved = localStorage.getItem('jansamvad_selected_city');
    return saved && saved !== 'ALL' ? saved : 'वाराणसी';
  });

  useEffect(() => {
    const handleCityChange = (e: any) => {
      const city = e.detail;
      setSelectedCity(city && city !== 'ALL' ? city : 'वाराणसी');
    };

    window.addEventListener('jansamvad_city_changed', handleCityChange);
    return () => {
      window.removeEventListener('jansamvad_city_changed', handleCityChange);
    };
  }, []);

  const { data: apiWeatherData } = useQuery({
    queryKey: ['widgetWeather', selectedCity],
    queryFn: () => weatherApi.getWeather(selectedCity),
    enabled: false,
    staleTime: 1000 * 60 * 10,
  });

  const activeWeather = apiWeatherData?.data || propWeather;
  const currentCity = activeWeather?.city || selectedCity || 'वाराणसी';
  const currentTemp = activeWeather?.temperature ?? 32;
  const currentCondition = activeWeather?.condition || 'धूप / साफ मौसम (Sunny)';

  // 7-day Weekly Forecast (Som, Mangal, Budh, Guru, Shukra, Shani, Ravi)
  const weekDays = activeWeather?.forecast && activeWeather.forecast.length === 7
    ? activeWeather.forecast.map((f, i) => ({
        day: f.day || ['सोम', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'रवि'][i],
        temp: `${f.temp}°`,
        condition: f.condition || '☀️ धूप',
      }))
    : [
        { day: 'सोम', temp: '33°', condition: '☀️ धूप' },
        { day: 'मंगल', temp: '31°', condition: '⛅ बादल' },
        { day: 'बुध', temp: '29°', condition: '🌧️ बारिश' },
        { day: 'गुरु', temp: '30°', condition: '☀️ गर्मी' },
        { day: 'शुक्र', temp: '32°', condition: '⛅ साफ़' },
        { day: 'शनि', temp: '34°', condition: '☀️ धूप' },
        { day: 'रवि', temp: '28°', condition: '🌧️ वर्षा' },
      ];

  return (
    <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white p-5 rounded-3xl border border-blue-800/80 shadow-md space-y-4 font-hindi">
      {/* City & Live Status Header */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold text-blue-300 uppercase tracking-wider flex items-center gap-1.5">
          <CloudSun className="w-4 h-4 text-amber-400" />
          मौसम अपडेट (7-Day Weather Forecast)
        </span>
        <span className="text-xs font-extrabold bg-blue-800/60 px-3 py-1 rounded-full text-amber-300 border border-blue-700/60 shadow-2xs">
          📍 {currentCity}
        </span>
      </div>

      {/* Today's Live Temperature & Condition Details */}
      <div className="flex items-center justify-between py-2 border-y border-blue-800/60">
        <div>
          <span className="text-4xl font-black text-white tracking-tight">{currentTemp}°C</span>
          <p className="text-xs font-bold text-amber-300 capitalize mt-0.5">
            {currentCondition}
          </p>
        </div>
        <div className="text-right text-xs text-blue-200 space-y-1 font-medium">
          <div className="flex items-center justify-end gap-1">
            <Droplets className="w-3.5 h-3.5 text-blue-400" />
            <span>नमी: {activeWeather?.humidity || 68}%</span>
          </div>
          <div className="flex items-center justify-end gap-1">
            <Wind className="w-3.5 h-3.5 text-blue-400" />
            <span>हवा: {activeWeather?.windSpeed || 14} km/h</span>
          </div>
        </div>
      </div>

      {/* 7-Day Weekly Forecast Strip */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-black text-blue-300 uppercase tracking-wider block">
          पूरे सप्ताह का पूर्वाअनुमान (Weekly Forecast):
        </span>
        <div className="grid grid-cols-7 gap-1 text-center text-[10px]">
          {weekDays.map((w, idx) => (
            <div
              key={idx}
              className={`p-1.5 rounded-xl border transition flex flex-col items-center justify-between ${
                idx === 0
                  ? 'bg-blue-600 text-white border-blue-400 shadow-xs'
                  : 'bg-blue-950/60 text-blue-100 border-blue-800/50 hover:bg-blue-900/50'
              }`}
            >
              <span className="font-extrabold text-blue-200">{w.day}</span>
              <span className="text-xs my-0.5">{w.temp}</span>
              <span className="text-[9px] text-amber-300 font-bold truncate max-w-full">{w.condition}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
