import React, { useState } from 'react';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { Filter, RotateCcw } from 'lucide-react';

export interface NewsFiltersProps {
  categories?: Array<{ id: string; name: string; hindiName?: string; slug: string }>;
  states?: Array<{ id: string; name: string; hindiName?: string; slug: string }>;
  selectedCategory?: string;
  selectedState?: string;
  selectedSort?: string;
  onFilterChange: (filters: { category?: string; state?: string; sort?: string }) => void;
  onReset: () => void;
}

export const NewsFilters: React.FC<NewsFiltersProps> = ({
  categories = [],
  states = [],
  selectedCategory = '',
  selectedState = '',
  selectedSort = 'latest',
  onFilterChange,
  onReset,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const categoryOptions = [
    { label: 'सभी श्रेणियां', value: '' },
    ...categories.map((c) => ({ label: c.hindiName || c.name, value: c.slug })),
  ];

  const stateOptions = [
    { label: 'सभी राज्य', value: '' },
    ...states.map((s) => ({ label: s.hindiName || s.name, value: s.slug })),
  ];

  const sortOptions = [
    { label: 'ताज़ा (Newest)', value: 'latest' },
    { label: 'पुराना (Oldest)', value: 'oldest' },
    { label: 'लोकप्रिय (Most Viewed)', value: 'popular' },
  ];

  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs mb-6 font-hindi">
      {/* Desktop Filter Bar */}
      <div className="hidden sm:flex items-center gap-4 flex-wrap">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-700 uppercase tracking-wider shrink-0">
          <Filter className="w-4 h-4 text-red-600" />
          फ़िल्टर करें:
        </div>

        <div className="w-44">
          <Select
            options={categoryOptions}
            value={selectedCategory}
            onChange={(e) => onFilterChange({ category: e.target.value, state: selectedState, sort: selectedSort })}
          />
        </div>

        <div className="w-40">
          <Select
            options={stateOptions}
            value={selectedState}
            onChange={(e) => onFilterChange({ category: selectedCategory, state: e.target.value, sort: selectedSort })}
          />
        </div>

        <div className="w-44">
          <Select
            options={sortOptions}
            value={selectedSort}
            onChange={(e) => onFilterChange({ category: selectedCategory, state: selectedState, sort: e.target.value })}
          />
        </div>

        {(selectedCategory || selectedState || selectedSort !== 'latest') && (
          <Button variant="ghost" size="sm" onClick={onReset} leftIcon={<RotateCcw className="w-3.5 h-3.5" />}>
            रीसेट
          </Button>
        )}
      </div>

      {/* Mobile Filter Toggle */}
      <div className="sm:hidden flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsOpen(!isOpen)}
          leftIcon={<Filter className="w-4 h-4 text-red-600" />}
        >
          {isOpen ? 'फ़िल्टर बंद करें' : 'फ़िल्टर बदलें'}
        </Button>
        {(selectedCategory || selectedState || selectedSort !== 'latest') && (
          <Button variant="ghost" size="sm" onClick={onReset}>
            रीसेट करें
          </Button>
        )}
      </div>

      {/* Mobile Filter Drawer */}
      {isOpen && (
        <div className="sm:hidden pt-4 mt-3 border-t border-slate-100 space-y-3">
          <Select
            label="श्रेणी चुनिए"
            options={categoryOptions}
            value={selectedCategory}
            onChange={(e) => onFilterChange({ category: e.target.value, state: selectedState, sort: selectedSort })}
          />
          <Select
            label="राज्य चुनिए"
            options={stateOptions}
            value={selectedState}
            onChange={(e) => onFilterChange({ category: selectedCategory, state: e.target.value, sort: selectedSort })}
          />
          <Select
            label="क्रम (Sort)"
            options={sortOptions}
            value={selectedSort}
            onChange={(e) => onFilterChange({ category: selectedCategory, state: selectedState, sort: e.target.value })}
          />
        </div>
      )}
    </div>
  );
};
