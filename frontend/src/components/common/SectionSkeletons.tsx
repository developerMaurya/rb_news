import React from 'react';
import { Skeleton, CardSkeleton } from './Skeleton';

export const HeroSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-4 bg-white p-4 rounded-xl border border-slate-100 shadow-2xs">
        <Skeleton className="h-72 sm:h-96 w-full rounded-lg" />
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-2/3" />
      </div>
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex gap-3 p-3 bg-white rounded-xl border border-slate-100">
            <Skeleton className="w-24 h-20 rounded-lg shrink-0" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SectionSkeleton: React.FC = () => {
  return (
    <div className="space-y-4 my-6">
      <div className="flex items-center justify-between pb-2 border-b-2 border-slate-200">
        <Skeleton className="h-6 w-36" />
        <Skeleton className="h-4 w-16" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
};

export const VideoSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="bg-slate-900 p-3 rounded-xl border border-slate-800 space-y-3">
          <Skeleton className="h-40 w-full rounded-lg bg-slate-800" />
          <Skeleton className="h-5 w-full bg-slate-800" />
          <Skeleton className="h-3 w-1/3 bg-slate-800" />
        </div>
      ))}
    </div>
  );
};

export const GallerySkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="bg-white p-3 rounded-xl border border-slate-100 space-y-3">
          <Skeleton className="h-40 w-full rounded-lg" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-3 w-1/3" />
        </div>
      ))}
    </div>
  );
};

export const SidebarSkeleton: React.FC = () => {
  return (
    <div className="bg-white p-4 rounded-xl border border-slate-100 space-y-4">
      <Skeleton className="h-6 w-32" />
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="flex gap-3 items-center">
          <Skeleton className="w-6 h-6 rounded-full shrink-0" />
          <Skeleton className="h-4 flex-1" />
        </div>
      ))}
    </div>
  );
};
