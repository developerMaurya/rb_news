import React from 'react';
import { Trophy, Activity, Flame, ShieldAlert } from 'lucide-react';

export const LiveCricketWidget: React.FC = () => {
  return (
    <div className="bg-gradient-to-br from-emerald-950 via-slate-900 to-emerald-950 text-white p-4 sm:p-5 rounded-3xl border border-emerald-800/80 shadow-md space-y-3.5 font-hindi">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-amber-400" />
          <h3 className="text-base sm:text-lg font-black text-white font-baloo tracking-tight">
            लाइव क्रिकेट स्कोर (Live Cricket Match)
          </h3>
        </div>
        <span className="text-[10px] font-black text-white bg-[#cc0000] px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1 animate-pulse shadow-xs">
          <Activity className="w-3 h-3" /> LIVE
        </span>
      </div>

      {/* Match Details & Score Box */}
      <div className="bg-emerald-900/40 p-3.5 rounded-2xl border border-emerald-700/50 space-y-2.5">
        <div className="flex items-center justify-between text-[11px] font-extrabold text-amber-300">
          <span>भारत (IND) vs ऑस्ट्रेलिया (AUS) — 3rd ODI Match</span>
          <span className="bg-emerald-800 px-2 py-0.5 rounded text-white">RR: 6.42</span>
        </div>

        {/* Teams Score Grid */}
        <div className="flex items-center justify-between pt-1">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-blue-600 text-white font-black text-[10px] flex items-center justify-center">IND</span>
              <span className="text-lg font-black text-white">284/4 <span className="text-xs text-slate-300 font-normal">(44.2 overs)</span></span>
            </div>
            <div className="flex items-center gap-2 opacity-70">
              <span className="w-5 h-5 rounded-full bg-yellow-500 text-slate-900 font-black text-[10px] flex items-center justify-center">AUS</span>
              <span className="text-sm font-bold text-slate-200">276/10 <span className="text-xs text-slate-400">(48.5 overs)</span></span>
            </div>
          </div>

          <div className="text-right space-y-1">
            <span className="inline-block bg-amber-400 text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-full shadow-xs">
              भारत को जीत के लिए 34 गेंदों में 9 रन चाहिए
            </span>
          </div>
        </div>

        {/* Batter & Bowler Current Stats */}
        <div className="pt-2 border-t border-emerald-800/60 grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-900/60 p-2 rounded-xl border border-emerald-800/40 space-y-1">
            <span className="text-[10px] font-black text-amber-300 block">क्रिज पर बल्लेबाज (Batters):</span>
            <p className="font-extrabold text-white">शुभमन गिल: <span className="text-amber-300 font-black">94* (82b)</span></p>
            <p className="font-bold text-slate-300">हार्दिक पांड्या: 28 (19b)</p>
          </div>
          <div className="bg-slate-900/60 p-2 rounded-xl border border-emerald-800/40 space-y-1">
            <span className="text-[10px] font-black text-amber-300 block">गेंदबाज (Current Bowler):</span>
            <p className="font-extrabold text-white">मिचेल स्टार्क: <span className="text-amber-300 font-black">2/54</span></p>
            <p className="text-[10px] text-slate-400">(8.2 ओवर)</p>
          </div>
        </div>
      </div>
    </div>
  );
};
