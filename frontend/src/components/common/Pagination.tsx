import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '../ui/Button';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalRecords?: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalRecords,
  onPageChange,
}) => {
  if (totalPages <= 1) return null;

  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (currentPage > 3) pages.push('...');

      const start = Math.max(2, currentPage - 1);
      const end = Math.min(totalPages - 1, currentPage + 1);

      for (let i = start; i <= end; i++) pages.push(i);

      if (currentPage < totalPages - 2) pages.push('...');
      pages.push(totalPages);
    }
    return pages;
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-t border-slate-200 mt-6 font-hindi">
      {totalRecords !== undefined && (
        <span className="text-xs font-semibold text-slate-500">
          कुल {totalRecords} में से पृष्ठ {currentPage} / {totalPages}
        </span>
      )}

      <div className="flex items-center gap-1.5 ml-auto">
        <Button
          variant="outline"
          size="sm"
          disabled={currentPage <= 1}
          onClick={() => onPageChange(currentPage - 1)}
          leftIcon={<ChevronLeft className="w-4 h-4" />}
        >
          पिछला
        </Button>

        <div className="hidden sm:flex items-center gap-1">
          {getPageNumbers().map((num, idx) => {
            if (num === '...') {
              return (
                <span key={`ellipsis-${idx}`} className="px-2 text-xs text-slate-400 font-bold">
                  ...
                </span>
              );
            }
            const isCurrent = num === currentPage;
            return (
              <button
                key={num}
                onClick={() => onPageChange(Number(num))}
                className={`w-8 h-8 rounded-lg text-xs font-black transition border ${
                  isCurrent
                    ? 'bg-red-600 text-white border-red-600 shadow-2xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:border-red-400'
                }`}
              >
                {num}
              </button>
            );
          })}
        </div>

        <Button
          variant="outline"
          size="sm"
          disabled={currentPage >= totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          rightIcon={<ChevronRight className="w-4 h-4" />}
        >
          अगला
        </Button>
      </div>
    </div>
  );
};
