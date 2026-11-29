import React from 'react';

export const Skeleton = ({ className = '' }) => {
  return (
    <div
      className={`animate-pulse bg-ivory-300/60 dark:bg-ink-800 rounded-md ${className}`}
    />
  );
};

export const BookCardSkeleton = () => {
  return (
    <div className="bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 rounded-md overflow-hidden p-3.5 space-y-3">
      <Skeleton className="w-full h-56 rounded" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
      <div className="flex justify-between items-center pt-2">
        <Skeleton className="h-5 w-1/3" />
        <Skeleton className="h-8 w-20 rounded" />
      </div>
    </div>
  );
};
