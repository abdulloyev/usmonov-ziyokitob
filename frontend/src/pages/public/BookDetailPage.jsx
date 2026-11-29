import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Star,
  ShieldCheck,
  Truck,
  RotateCcw,
  BookOpen,
  Calendar,
  Layers,
  Globe,
  Share2,
  Check,
  AlertCircle,
} from 'lucide-react';
import { bookService } from '../../services/bookService';
import { formatUZS, formatDate } from '../../utils/formatters';
import { useCartStore } from '../../store/useCartStore';
import { useWishlistStore } from '../../store/useWishlistStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useToastStore } from '../../store/useToastStore';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { BookGrid } from '../../components/books/BookGrid';

export const BookDetailPage = () => {
  const { slug } = useParams();
  const { addToCart } = useCartStore();
  const { toggleWishlist, isWishlisted } = useWishlistStore();
  const { isAuthenticated } = useAuthStore();
  const { addToast } = useToastStore();

  const [book, setBook] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [userRating, setUserRating] = useState(5);
  const [userComment, setUserComment] = useState('');

  useEffect(() => {
    const fetchBook = async () => {
      try {
        setIsLoading(true);
        const res = await bookService.getBookBySlug(slug);
        if (res.success && res.data) {
          setBook(res.data);
          setRelated(res.related || []);

          // Fetch reviews
          const revRes = await bookService.getReviews(res.data._id);
          if (revRes.success) setReviews(revRes.data || []);
        }
      } catch (err) {
        console.error('Book load error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchBook();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center text-sm text-ink-500">
        Kitob ma’lumotlari yuklanmoqda...
      </div>
    );
  }

  if (!book) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <h2 className="font-serif font-bold text-2xl">Kitob topilmadi</h2>
        <Link to="/catalog">
          <Button variant="primary">Katalogga qaytish</Button>
        </Link>
      </div>
    );
  }

  const effectivePrice = book.discountPrice && book.discountPrice > 0 ? book.discountPrice : book.price;
  const isFavorite = isWishlisted(book._id);
  const isOutOfStock = book.stock <= 0;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      addToast('Savatga qo‘shish uchun iltimos tizimga kiring', 'info');
      return;
    }
    if (isOutOfStock) {
      addToast('Bu kitob hozircha zaxirada qolmagan', 'error');
      return;
    }

    try {
      await addToCart(book._id, quantity);
      addToast(`${quantity} ta "${book.title}" savatga qo‘shildi!`, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleToggleWishlist = async () => {
    if (!isAuthenticated) {
      addToast('Sevimlilarga saqlash uchun tizimga kiring', 'info');
      return;
    }
    try {
      const res = await toggleWishlist(book._id);
      addToast(res.message, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      addToast('Sharh qoldirish uchun tizimga kiring', 'info');
      return;
    }
    if (!userComment.trim()) {
      addToast('Iltimos, fikringizni yozing', 'error');
      return;
    }

    try {
      setIsSubmittingReview(true);
      const res = await bookService.addReview(book._id, {
        rating: userRating,
        comment: userComment.trim(),
      });
      if (res.success) {
        addToast(res.message, 'success');
        setUserComment('');
        // Refresh reviews
        const revRes = await bookService.getReviews(book._id);
        if (revRes.success) setReviews(revRes.data || []);
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Main Details Section */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12">
        {/* Left Cover Image */}
        <div className="md:col-span-5 lg:col-span-4">
          <div className="relative aspect-[3/4] rounded-lg overflow-hidden border-2 border-ivory-300 dark:border-ink-800 shadow-xl bg-ivory-200/50 dark:bg-ink-900 sticky top-24">
            <img
              src={book.coverImage}
              alt={book.title}
              className="w-full h-full object-cover"
            />
            {book.discountPrice && (
              <span className="absolute top-3 left-3 bg-burgundy-800 text-white text-xs font-bold px-2.5 py-1 rounded shadow">
                Chegirma
              </span>
            )}
          </div>
        </div>

        {/* Right Product Info */}
        <div className="md:col-span-7 lg:col-span-8 space-y-6">
          {/* Breadcrumb & Category */}
          <div className="flex items-center gap-2 text-xs text-ink-500">
            <Link to="/" className="hover:text-copper-600">Bosh sahifa</Link>
            <span>/</span>
            <Link to="/catalog" className="hover:text-copper-600">Katalog</Link>
            <span>/</span>
            <span className="text-copper-700 dark:text-copper-400 font-medium">
              {book.category?.name}
            </span>
          </div>

          {/* Title and Author */}
          <div>
            <h1 className="font-serif font-black text-2xl sm:text-3xl lg:text-4xl text-ink-950 dark:text-ivory-50 leading-tight">
              {book.title}
            </h1>
            <p className="text-base text-copper-700 dark:text-copper-400 font-medium mt-1">
              Muallif: <span className="font-bold">{book.author}</span>
            </p>
          </div>

          {/* Ratings & Stock badge */}
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5 text-amber-500 font-bold bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 rounded">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>{book.rating ? book.rating.toFixed(1) : '5.0'}</span>
              <span className="text-ink-400 font-normal">({book.reviewCount} ta sharh)</span>
            </div>

            <Badge variant={isOutOfStock ? 'danger' : 'success'}>
              {isOutOfStock ? 'Omborda tugagan' : `Mavjud: ${book.stock} ta`}
            </Badge>

            {book.bestseller && <Badge variant="copper">Bestseller</Badge>}
          </div>

          {/* Price Box */}
          <div className="p-4 rounded-md bg-ivory-200/60 dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 flex items-center justify-between">
            <div>
              <div className="font-serif font-extrabold text-2xl sm:text-3xl text-ink-950 dark:text-ivory-100">
                {formatUZS(effectivePrice)}
              </div>
              {book.discountPrice && (
                <div className="flex items-center gap-2 text-xs text-ink-500">
                  <span className="line-through">{formatUZS(book.price)}</span>
                  <span className="text-burgundy-700 dark:text-burgundy-400 font-semibold">
                    Tejov: {formatUZS(book.price - book.discountPrice)}
                  </span>
                </div>
              )}
            </div>

            {/* Quantity Selector */}
            {!isOutOfStock && (
              <div className="flex items-center border border-ivory-400 dark:border-ink-700 rounded-md bg-white dark:bg-ink-950">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-1.5 text-sm font-bold text-ink-700 hover:text-ink-950 dark:text-ivory-200"
                >
                  -
                </button>
                <span className="px-3 text-xs font-bold text-ink-900 dark:text-ivory-100">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(book.stock, quantity + 1))}
                  className="px-3 py-1.5 text-sm font-bold text-ink-700 hover:text-ink-950 dark:text-ivory-200"
                >
                  +
                </button>
              </div>
            )}
          </div>

          {/* CTA Buttons */}
          <div className="flex items-center gap-3">
            <Button
              onClick={handleAddToCart}
              disabled={isOutOfStock}
              variant="primary"
              size="lg"
              className="flex-1"
              icon={ShoppingBag}
            >
              {isOutOfStock ? 'Sotuvda mavjud emas' : 'Savatga qo‘shish'}
            </Button>

            <button
              onClick={handleToggleWishlist}
              aria-label="Sevimlilar"
              className={`p-3 rounded-md border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 transition ${
                isFavorite ? 'text-burgundy-700 fill-burgundy-700' : 'text-ink-600 dark:text-ivory-200'
              }`}
            >
              <Heart className={`w-5 h-5 ${isFavorite ? 'fill-burgundy-700' : ''}`} />
            </button>
          </div>

          {/* Meta specifications table */}
          <div className="pt-4 border-t border-ivory-300 dark:border-ink-800 grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-ink-500 dark:text-ink-400 block">ISBN raqami:</span>
              <span className="font-semibold text-ink-900 dark:text-ivory-100">{book.isbn}</span>
            </div>
            <div>
              <span className="text-ink-500 dark:text-ink-400 block">Nashriyot:</span>
              <span className="font-semibold text-ink-900 dark:text-ivory-100">{book.publisher}</span>
            </div>
            <div>
              <span className="text-ink-500 dark:text-ink-400 block">Nashr yili:</span>
              <span className="font-semibold text-ink-900 dark:text-ivory-100">{book.publicationYear}</span>
            </div>
            <div>
              <span className="text-ink-500 dark:text-ink-400 block">Sahifalar soni:</span>
              <span className="font-semibold text-ink-900 dark:text-ivory-100">{book.pageCount} bet</span>
            </div>
            <div>
              <span className="text-ink-500 dark:text-ink-400 block">Tili:</span>
              <span className="font-semibold text-ink-900 dark:text-ivory-100">{book.language}</span>
            </div>
            <div>
              <span className="text-ink-500 dark:text-ink-400 block">Muqova turi:</span>
              <span className="font-semibold text-ink-900 dark:text-ivory-100">Qattiq muqova</span>
            </div>
          </div>
        </div>
      </div>

      {/* Description & Reviews Tabs */}
      <div className="pt-8 border-t border-ivory-300 dark:border-ink-800 space-y-8">
        <div>
          <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-ivory-100 mb-3">
            Kitob haqida batafsil
          </h3>
          <div className="text-sm text-ink-700 dark:text-ink-300 leading-relaxed whitespace-pre-line bg-white dark:bg-ink-900 p-6 rounded-md border border-ivory-300 dark:border-ink-800 shadow-sm">
            {book.description}
          </div>
        </div>

        {/* Reviews Section */}
        <div>
          <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-ivory-100 mb-4">
            Kitobxonlar fikrlari ({reviews.length})
          </h3>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Reviews List */}
            <div className="lg:col-span-7 space-y-4">
              {reviews.length === 0 ? (
                <p className="text-xs text-ink-500 italic p-6 rounded border border-dashed border-ivory-300 dark:border-ink-800 text-center">
                  Ushbu kitobga birinchi bo‘lib sharh qoldiring!
                </p>
              ) : (
                reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="p-4 rounded-md bg-white dark:bg-ink-900 border border-ivory-200 dark:border-ink-800 space-y-2 shadow-sm"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <div className="font-bold text-ink-900 dark:text-ivory-100">
                        {rev.user?.name || 'Kitobxon'}
                      </div>
                      <span className="text-[11px] text-ink-400">
                        {formatDate(rev.createdAt, false)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-gray-300 dark:text-gray-600'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-ink-700 dark:text-ink-300 leading-relaxed">
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Leave a review form */}
            <div className="lg:col-span-5 bg-white dark:bg-ink-900 p-6 rounded-md border border-ivory-300 dark:border-ink-800 shadow-sm h-fit">
              <h4 className="font-serif font-bold text-base text-ink-900 dark:text-ivory-100 mb-3">
                Fikr qoldirish
              </h4>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase text-ink-700 dark:text-ink-300 mb-1.5">
                    Baholang
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        type="button"
                        key={star}
                        onClick={() => setUserRating(star)}
                        className="p-1 focus:outline-none"
                      >
                        <Star
                          className={`w-6 h-6 transition ${
                            star <= userRating
                              ? 'fill-amber-400 text-amber-400 scale-110'
                              : 'text-gray-300 dark:text-gray-600'
                          }`}
                        />
                      </button>
                    ))}
                    <span className="text-xs font-bold text-amber-500 ml-2">
                      {userRating} / 5
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase text-ink-700 dark:text-ink-300 mb-1.5">
                    Sizning sharhingiz
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={userComment}
                    onChange={(e) => setUserComment(e.target.value)}
                    placeholder="Kitob sizga qanday taassurot qoldirdi? Asarning qaysi jihatlari ma’qul keldi?"
                    className="w-full text-xs rounded-md border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-950 p-3 focus:outline-none focus:ring-1 focus:ring-copper-500"
                  />
                </div>

                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  isLoading={isSubmittingReview}
                  className="w-full"
                >
                  Sharhni yuborish
                </Button>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* Related Books */}
      {related.length > 0 && (
        <div className="pt-8 border-t border-ivory-300 dark:border-ink-800 space-y-4">
          <h3 className="font-serif font-bold text-xl text-ink-950 dark:text-ivory-100">
            Shu turkumdagi boshqa asarlar
          </h3>
          <BookGrid books={related} />
        </div>
      )}
    </div>
  );
};
