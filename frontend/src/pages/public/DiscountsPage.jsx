import React, { useEffect, useState } from 'react';
import { bookService } from '../../services/bookService';
import { BookGrid } from '../../components/books/BookGrid';

export const DiscountsPage = () => {
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    bookService.getDiscountedBooks().then((res) => {
      if (res.success) setBooks(res.data || []);
      setIsLoading(false);
    });
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="pb-4 border-b border-ivory-300 dark:border-ink-800">
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-burgundy-800 dark:text-burgundy-400">
          Chegirmadagi kitoblar
        </h1>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
          Maxsus narxlardagi sifatli asarlar va qulay takliflar
        </p>
      </div>
      <BookGrid books={books} isLoading={isLoading} />
    </div>
  );
};
