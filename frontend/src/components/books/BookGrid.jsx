import React from 'react';
import { BookCard } from './BookCard';
import { BookCardSkeleton } from '../common/Skeleton';
import { EmptyState } from '../common/EmptyState';

export const BookGrid = ({
  books = [],
  isLoading = false,
  emptyTitle = 'Kitoblar topilmadi',
  emptyDescription = 'Qidiruv parametrlarini o‘zgartirib qayta urinib ko‘ring.',
  columns = 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4',
}) => {
  if (isLoading) {
    return (
      <div className={`grid ${columns} gap-4 md:gap-5`}>
        {Array.from({ length: 8 }).map((_, i) => (
          <BookCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (books.length === 0) {
    return <EmptyState title={emptyTitle} description={emptyDescription} />;
  }

  return (
    <div className={`grid ${columns} gap-4 md:gap-5`}>
      {books.map((book) => (
        <BookCard key={book._id || book.id} book={book} />
      ))}
    </div>
  );
};
