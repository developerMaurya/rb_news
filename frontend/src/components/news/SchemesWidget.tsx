import React from 'react';
import { Link } from 'react-router-dom';
import { SchemeItem } from '../../types';
import { SchemeCard } from './SchemeCard';
import { Landmark, ArrowRight } from 'lucide-react';

export interface SchemesWidgetProps {
  schemes: SchemeItem[];
}

export const SchemesWidget: React.FC<SchemesWidgetProps> = ({ schemes }) => {
  if (!schemes || schemes.length === 0) return null;

  return (
    <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
      <div className="flex items-center justify-between pb-2.5 border-b-2 border-amber-500">
        <div className="flex items-center gap-2">
          <Landmark className="w-5 h-5 text-amber-600" />
          <h3 className="text-base font-black text-slate-900 font-hindi">
            सरकारी योजनाएं (Schemes)
          </h3>
        </div>
        <Link to="/schemes" className="text-xs font-bold text-amber-700 hover:underline flex items-center gap-0.5">
          सभी देखें <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {schemes.slice(0, 4).map((scheme) => (
          <SchemeCard key={scheme.id || scheme._id} scheme={scheme} />
        ))}
      </div>
    </div>
  );
};
