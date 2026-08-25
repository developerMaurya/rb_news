import React from 'react';
import { CategoryItem } from '../../types';
import { FolderTree, Tag } from 'lucide-react';

export interface SubCategoryPill {
  nameHindi: string;
  slug: string;
  icon?: string;
}

export interface CategoryHeaderProps {
  category: CategoryItem;
  subCategories?: SubCategoryPill[];
  selectedSubCategory?: string | null;
  onSelectSubCategory?: (slug: string | null) => void;
  totalRecords?: number;
}

export const CategoryHeader: React.FC<CategoryHeaderProps> = ({
  category,
  subCategories = [],
  selectedSubCategory = null,
  onSelectSubCategory,
  totalRecords,
}) => {
  const title = category.hindiName || category.name;

  return (
    <div className="bg-gradient-to-r from-[#cc0000] via-slate-900 to-slate-950 text-white rounded-3xl p-6 sm:p-8 shadow-md mb-6 font-hindi space-y-4">
      <div className="flex items-center gap-2 text-xs font-bold text-red-200 uppercase tracking-widest">
        <FolderTree className="w-4 h-4 text-amber-400" />
        श्रेणी एवं उप-श्रेणी समाचार (Category & Subcategories)
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight font-baloo">
            {title}
          </h1>
          {category.description && (
            <p className="text-xs sm:text-sm text-slate-200 mt-1 max-w-2xl font-medium">
              {category.description}
            </p>
          )}
        </div>

        {totalRecords !== undefined && (
          <span className="bg-white/15 text-amber-300 text-xs font-black px-4 py-1.5 rounded-full border border-white/20 shadow-xs">
            {totalRecords} समाचार उपलब्ध
          </span>
        )}
      </div>

      {/* Subcategories Filter Pills Bar */}
      {subCategories.length > 0 && (
        <div className="pt-3 border-t border-white/15 space-y-2">
          <span className="text-[11px] font-black text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
            <Tag className="w-3.5 h-3.5 text-amber-400" />
            उप-श्रेणी फिल्टर (Filter by Subcategory):
          </span>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1 scroll-smooth">
            {/* All Category News Button */}
            <button
              onClick={() => onSelectSubCategory && onSelectSubCategory(null)}
              className={`px-4 py-1.5 text-xs font-black rounded-full transition border shrink-0 whitespace-nowrap shadow-2xs ${
                selectedSubCategory === null
                  ? 'bg-amber-400 text-slate-950 border-amber-300 scale-102 font-black'
                  : 'bg-white/10 text-white border-white/20 hover:bg-white/20'
              }`}
            >
              सभी (All {title})
            </button>

            {/* Subcategory Pills */}
            {subCategories.map((sub) => {
              const isSelected = selectedSubCategory === sub.slug;

              return (
                <button
                  key={sub.slug}
                  onClick={() => onSelectSubCategory && onSelectSubCategory(sub.slug)}
                  className={`px-4 py-1.5 text-xs font-extrabold rounded-full transition border shrink-0 whitespace-nowrap shadow-2xs flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-amber-400 text-slate-950 border-amber-300 scale-102 font-black'
                      : 'bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-amber-300'
                  }`}
                >
                  {sub.icon && <span>{sub.icon}</span>}
                  <span>{sub.nameHindi}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
