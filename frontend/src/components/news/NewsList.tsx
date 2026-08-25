import React from 'react';
import { NewsItem } from '../../types';
import { NewsCard } from './NewsCard';
import { ListSkeleton } from '../common/Skeleton';
import { EmptyState } from '../common/EmptyState';

export interface NewsListProps {
  newsList: NewsItem[];
  isLoading?: boolean;
}

export const NewsList: React.FC<NewsListProps> = ({ newsList, isLoading = false }) => {
  if (isLoading) {
    return <ListSkeleton rows={4} />;
  }

  if (!newsList || newsList.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="flex flex-col gap-3">
      {newsList.map((item) => (
        <NewsCard key={item.id || item._id} news={item} variant="horizontal" />
      ))}
    </div>
  );
};
