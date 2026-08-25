import React from 'react';
import { DollarSign, Coins, TrendingUp, ArrowUpRight, ArrowDownRight } from 'lucide-react';

export const CurrencyRatesWidget: React.FC = () => {
  const currencyList = [
    { code: 'USD/INR', rate: '₹83.45', change: '+0.12%', isUp: true },
    { code: 'EUR/INR', rate: '₹90.20', change: '-0.08%', isUp: false },
    { code: 'GBP/INR', rate: '₹106.10', change: '+0.24%', isUp: true },
  ];

  const commodityList = [
    { name: 'सोना 24K (Gold)', price: '₹74,500 / 10g', change: '+0.35%', isUp: true },
    { name: 'चांदी (Silver)', price: '₹87,200 / kg', change: '-0.15%', isUp: false },
    { name: 'कच्चा तेल (Brent Oil)', price: '$78.40 / bbl', change: '+0.45%', isUp: true },
  ];

  return (
    <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200 shadow-md space-y-4 font-hindi">
      {/* Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-emerald-600" />
          <h3 className="text-base sm:text-lg font-black text-slate-900 font-baloo tracking-tight">
            मुद्रा एवं जिंस दरें (Currency & Commodity Market)
          </h3>
        </div>
        <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
          LIVE RATES
        </span>
      </div>

      {/* Currency Exchange Rates Grid */}
      <div className="grid grid-cols-3 gap-2 text-center text-xs">
        {currencyList.map((c, idx) => (
          <div key={idx} className="bg-slate-50 p-2.5 rounded-2xl border border-slate-100 space-y-1">
            <span className="text-[10px] font-black text-slate-500 block">{c.code}</span>
            <span className="text-sm font-black text-slate-900 block">{c.rate}</span>
            <span
              className={`inline-flex items-center gap-0.5 text-[10px] font-black px-1.5 py-0.5 rounded ${
                c.isUp ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
              }`}
            >
              {c.isUp ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
              {c.change}
            </span>
          </div>
        ))}
      </div>

      {/* Commodity Market Prices */}
      <div className="pt-2 border-t border-slate-100 space-y-2">
        <span className="text-[11px] font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
          <Coins className="w-3.5 h-3.5 text-amber-500" />
          सोना, चांदी व क्रूड ऑयल (Commodity Rates):
        </span>
        <div className="space-y-1.5 text-xs">
          {commodityList.map((m, idx) => (
            <div key={idx} className="flex items-center justify-between bg-amber-50/50 p-2 rounded-xl border border-amber-100">
              <span className="font-extrabold text-slate-900">{m.name}</span>
              <div className="flex items-center gap-2">
                <span className="font-black text-slate-900">{m.price}</span>
                <span
                  className={`text-[10px] font-black px-1.5 py-0.5 rounded ${
                    m.isUp ? 'text-emerald-700 bg-emerald-100' : 'text-red-700 bg-red-100'
                  }`}
                >
                  {m.change}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
