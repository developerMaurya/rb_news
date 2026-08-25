import React from 'react';
import { Link } from 'react-router-dom';
import { SchemeItem } from '../../types';
import { Landmark, ArrowUpRight } from 'lucide-react';

export interface SchemeCardProps {
  scheme: SchemeItem;
}

export const SchemeCard: React.FC<SchemeCardProps> = ({ scheme }) => {
  return (
    <article className="p-3.5 bg-gradient-to-br from-amber-50/50 to-white rounded-xl border border-amber-200/60 shadow-2xs hover:border-amber-400 transition duration-200 flex flex-col justify-between group">
      <div>
        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100/80 px-2 py-0.5 rounded-md mb-2">
          <Landmark className="w-3 h-3 text-amber-700" />
          {scheme.ministry || 'जन कल्याण योजना'}
        </span>

        <h4 className="text-xs sm:text-sm font-extrabold text-slate-900 group-hover:text-amber-700 transition line-clamp-2 leading-snug font-hindi mb-2">
          <Link to={`/schemes`}>{scheme.title}</Link>
        </h4>

        {scheme.benefits && (
          <p className="text-[11px] text-slate-600 line-clamp-2 font-hindi mb-3">
            {scheme.benefits}
          </p>
        )}
      </div>

      <div className="pt-2 border-t border-amber-100 flex items-center justify-between text-[11px]">
        <span className="text-amber-800 font-semibold">लाभार्थी सूची</span>
        <Link to={`/schemes`} className="text-amber-700 font-bold hover:underline flex items-center">
          आवेदन जानकारी <ArrowUpRight className="w-3 h-3 ml-0.5" />
        </Link>
      </div>
    </article>
  );
};
