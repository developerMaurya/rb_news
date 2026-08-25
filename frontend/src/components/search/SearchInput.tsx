import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, History, Trash2, ArrowUpRight } from 'lucide-react';
import { searchApi } from '../../api/search.api';

export interface SearchInputProps {
  initialQuery?: string;
  onSearchSubmit?: (query: string) => void;
  autoFocus?: boolean;
}

const RECENT_SEARCHES_KEY = 'jansamvad_recent_searches';

export const SearchInput: React.FC<SearchInputProps> = ({
  initialQuery = '',
  onSearchSubmit,
  autoFocus = false,
}) => {
  const [query, setQuery] = useState(initialQuery);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Load recent searches from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem(RECENT_SEARCHES_KEY);
      if (saved) {
        setRecentSearches(JSON.parse(saved));
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // Debounced API call for autocomplete suggestions
  useEffect(() => {
    if (!query.trim()) {
      setSuggestions([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const handler = setTimeout(async () => {
      try {
        const res = await searchApi.getSuggestions(query.trim());
        setSuggestions(res.data || []);
      } catch {
        setSuggestions([]);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(handler);
  }, [query]);

  // Handle outside click to dismiss dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const saveRecentSearch = (searchTerm: string) => {
    const clean = searchTerm.trim();
    if (!clean) return;

    try {
      const updated = [clean, ...recentSearches.filter((s) => s.toLowerCase() !== clean.toLowerCase())].slice(0, 5);
      setRecentSearches(updated);
      localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
    } catch {
      // Ignore storage errors
    }
  };

  const clearRecentSearches = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_SEARCHES_KEY);
    } catch {
      // Ignore
    }
  };

  const executeSearch = (targetQuery: string) => {
    const clean = targetQuery.trim();
    if (!clean) return;

    saveRecentSearch(clean);
    setShowDropdown(false);

    if (onSearchSubmit) {
      onSearchSubmit(clean);
    } else {
      navigate(`/search?q=${encodeURIComponent(clean)}`);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeSearch(query);
  };

  return (
    <div ref={containerRef} className="relative w-full font-hindi">
      <form onSubmit={handleSubmit} className="relative flex items-center">
        <input
          type="text"
          value={query}
          autoFocus={autoFocus}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowDropdown(true);
          }}
          onFocus={() => setShowDropdown(true)}
          placeholder="समाचार, स्थान या विषय खोजें (उदा: वाराणसी, चुनाव)..."
          className="w-full pl-11 pr-10 py-3 text-sm font-medium bg-white text-slate-900 placeholder:text-slate-400 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-600 focus:border-transparent shadow-2xs transition"
        />

        <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-slate-400" />

        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSuggestions([]);
            }}
            className="absolute right-3 top-3 p-1 text-slate-400 hover:text-slate-600 rounded-full"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </form>

      {/* Dropdown Suggestions & Recent Searches */}
      {showDropdown && (suggestions.length > 0 || recentSearches.length > 0) && (
        <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-xl border border-slate-200 z-50 overflow-hidden text-xs divide-y divide-slate-100">
          {/* Autocomplete Suggestions */}
          {suggestions.length > 0 && (
            <div className="p-2 space-y-1">
              <span className="block px-3 py-1 font-extrabold text-[10px] text-slate-400 uppercase tracking-wider">
                सुझाव (Suggestions):
              </span>
              {suggestions.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuery(item);
                    executeSearch(item);
                  }}
                  className="w-full flex items-center justify-between px-3 py-2 text-left font-bold text-slate-800 hover:bg-red-50 hover:text-red-600 rounded-lg transition"
                >
                  <span className="flex items-center gap-2">
                    <Search className="w-3.5 h-3.5 text-slate-400" />
                    {item}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-slate-300" />
                </button>
              ))}
            </div>
          )}

          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div className="p-2 space-y-1">
              <div className="flex items-center justify-between px-3 py-1">
                <span className="font-extrabold text-[10px] text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <History className="w-3 h-3 text-slate-400" />
                  हालिया खोज (Recent Searches):
                </span>
                <button
                  onClick={clearRecentSearches}
                  className="text-[10px] font-bold text-red-600 hover:underline flex items-center gap-0.5"
                >
                  <Trash2 className="w-3 h-3" /> साफ करें
                </button>
              </div>

              {recentSearches.map((rec, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setQuery(rec);
                    executeSearch(rec);
                  }}
                  className="w-full flex items-center justify-between px-3 py-1.5 text-left font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition"
                >
                  <span className="flex items-center gap-2">
                    <History className="w-3.5 h-3.5 text-slate-400" />
                    {rec}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
