import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlistStore } from '../../store/useWishlistStore';
import { BookGrid } from '../../components/books/BookGrid';
import { EmptyState } from '../../components/common/EmptyState';

export const WishlistPage = () => {
  const navigate = useNavigate();
  const { books, isLoading, fetchWishlist } = useWishlistStore();

  useEffect(() => {
    fetchWishlist();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="pb-4 border-b border-ivory-300 dark:border-ink-800">
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-ink-950 dark:text-ivory-50">
          Sevimli kitoblarim
        </h1>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
          Sizga yoqqan va kelajakda mutolaa qilish uchun saqlab qo‘yilgan asarlar
        </p>
      </div>

      {!isLoading && books.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Sevimlilar ro‘yxati bo‘sh"
          description="Siz hali hech bir kitobni sevimlilar ro‘yxatiga saqlamadingiz."
          actionLabel="Katalogga o‘tish"
          onAction={() => navigate('/catalog')}
        />
      ) : (
        <BookGrid books={books} isLoading={isLoading} />
      )}
    </div>
  );
};
