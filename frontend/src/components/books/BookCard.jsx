import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import { formatUZS } from '../../utils/formatters';
import { useCartStore } from '../../store/useCartStore';
import { useWishlistStore } from '../../store/useWishlistStore';
import { useToastStore } from '../../store/useToastStore';
import { useAuthStore } from '../../store/useAuthStore';

export const BookCard = ({ book }) => {
  const { addToCart } = useCartStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();
  const { addToast } = useToastStore();
  const { isAuthenticated } = useAuthStore();

  const isFavorite = isWishlisted(book._id || book.id);
  const effectivePrice =
    book.discountPrice && book.discountPrice > 0 ? book.discountPrice : book.price;
  const hasDiscount = book.discountPrice && book.discountPrice > 0;
  const isOutOfStock = book.stock <= 0;

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      addToast('Savatga qo‘shish uchun iltimos tizimga kiring', 'info');
      return;
    }

    if (isOutOfStock) {
      addToast('Ushbu kitob hozircha omborda qolmagan', 'error');
      return;
    }

    try {
      await addToCart(book._id || book.id, 1);
      addToast(`"${book.title}" savatga qo‘shildi!`, 'success');
    } catch (err) {
      addToast(err.message || 'Xatolik yuz berdi', 'error');
    }
  };

  const handleToggleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      addToast('Sevimlilarga saqlash uchun tizimga kiring', 'info');
      return;
    }

    try {
      const res = await toggleWishlist(book._id || book.id);
      addToast(res.message, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="group relative bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 rounded-md overflow-hidden flex flex-col justify-between transition-all duration-300 hover:shadow-lg hover:border-copper-500/50">
      {/* Top badges & Wishlist Button */}
      <div className="relative aspect-[3/4] bg-ivory-100 dark:bg-ink-950 overflow-hidden">
        <Link to={`/books/${book.slug}`}>
          <img
            src={book.coverImage}
            alt={book.title}
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1 items-start">
          {hasDiscount && (
            <span className="bg-burgundy-800 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
              Chegirma
            </span>
          )}
          {book.bestseller && (
            <span className="bg-copper-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow-sm">
              Bestseller
            </span>
          )}
          {isOutOfStock && (
            <span className="bg-ink-950/80 text-white text-[10px] font-bold px-2 py-0.5 rounded backdrop-blur-sm">
              Tugagan
            </span>
          )}
        </div>

        {/* Wishlist Button */}
        <button
          onClick={handleToggleWishlist}
          aria-label="Sevimlilar ro‘yxatiga qo‘shish"
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-white/90 dark:bg-ink-900/90 shadow backdrop-blur-sm flex items-center justify-center text-ink-600 dark:text-ivory-200 hover:text-burgundy-700 transition"
        >
          <Heart
            className={`w-4 h-4 transition-colors ${
              isFavorite ? 'fill-burgundy-700 text-burgundy-700' : ''
            }`}
          />
        </button>
      </div>

      {/* Book Details */}
      <div className="p-3.5 flex flex-col flex-1 justify-between">
        <div>
          {/* Category & Rating */}
          <div className="flex items-center justify-between text-xs text-copper-700 dark:text-copper-400 font-medium mb-1">
            <span className="truncate max-w-[130px]">
              {book.category?.name || 'Adabiyot'}
            </span>
            <div className="flex items-center gap-1 text-amber-500 font-semibold">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{book.rating ? book.rating.toFixed(1) : '5.0'}</span>
            </div>
          </div>

          {/* Title */}
          <Link to={`/books/${book.slug}`}>
            <h4 className="font-serif font-bold text-sm text-ink-900 dark:text-ivory-50 line-clamp-2 leading-snug group-hover:text-copper-600 transition-colors">
              {book.title}
            </h4>
          </Link>

          {/* Author */}
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-1 truncate">
            {book.author}
          </p>
        </div>

        {/* Price & Action */}
        <div className="mt-3 pt-2.5 border-t border-ivory-200 dark:border-ink-800 flex items-center justify-between">
          <div>
            <div className="text-sm font-bold text-ink-900 dark:text-ivory-100">
              {formatUZS(effectivePrice)}
            </div>
            {hasDiscount && (
              <div className="text-[11px] text-ink-400 line-through">
                {formatUZS(book.price)}
              </div>
            )}
          </div>

          <button
            onClick={handleAddToCart}
            disabled={isOutOfStock}
            aria-label="Savatga qo‘shish"
            className="p-2 rounded-md bg-burgundy-800 hover:bg-burgundy-900 dark:bg-burgundy-700 dark:hover:bg-burgundy-800 text-white disabled:opacity-40 disabled:cursor-not-allowed transition shadow-sm active:scale-95"
          >
            <ShoppingBag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
