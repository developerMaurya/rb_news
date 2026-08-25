import React from 'react';
import { NewsItem } from '../../types';
import { NewsCard } from './NewsCard';
import { CardSkeleton } from '../common/Skeleton';
import { EmptyState } from '../common/EmptyState';

export interface NewsGridProps {
  newsList: NewsItem[];
  isLoading?: boolean;
  columns?: 2 | 3 | 4;
}

export const NewsGrid: React.FC<NewsGridProps> = ({
  newsList,
  isLoading = false,
  columns = 3,
}) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (!newsList || newsList.length === 0) {
    return <EmptyState />;
  }

  const colClasses = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  };

  return (
    <div className={`grid ${colClasses[columns]} gap-6`}>
      {newsList.map((item) => (
        <NewsCard key={item.id || item._id} news={item} />
      ))}
    </div>
  );
};
