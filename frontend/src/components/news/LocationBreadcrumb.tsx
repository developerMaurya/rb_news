import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export interface LocationBreadcrumbProps {
  state?: { name: string; slug?: string; hindiName?: string };
  district?: { name: string; slug?: string; hindiName?: string };
  tehsil?: { name: string; slug?: string; hindiName?: string };
  category?: { name: string; slug?: string; hindiName?: string };
}

export const LocationBreadcrumb: React.FC<LocationBreadcrumbProps> = ({
  state,
  district,
  tehsil,
  category,
}) => {
  return (
    <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-slate-500 font-hindi py-2 flex-wrap">
      <Link to="/" className="hover:text-red-600 flex items-center gap-1 font-semibold">
        <Home className="w-3.5 h-3.5 text-slate-400" />
        गृह
      </Link>

      {category && (
        <>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <Link to={`/category/${category.slug || ''}`} className="hover:text-red-600 font-semibold">
            {category.hindiName || category.name}
          </Link>
        </>
      )}

      {state && (
        <>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <Link to={`/state/${state.slug || ''}`} className="hover:text-red-600 font-semibold">
            {state.hindiName || state.name}
          </Link>
        </>
      )}

      {district && (
        <>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <Link to={`/district/${district.slug || ''}`} className="hover:text-red-600 font-semibold">
            {district.hindiName || district.name}
          </Link>
        </>
      )}

      {tehsil && (
        <>
          <ChevronRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <span className="font-extrabold text-slate-900">{tehsil.hindiName || tehsil.name}</span>
        </>
      )}
    </nav>
  );
};
