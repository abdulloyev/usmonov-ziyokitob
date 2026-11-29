import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Trash2, ArrowRight, ShieldCheck, Ticket } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { useToastStore } from '../../store/useToastStore';
import { orderService } from '../../services/orderService';
import { formatUZS } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';

export const CartPage = () => {
  const navigate = useNavigate();
  const { items, subtotal, isLoading, fetchCart, updateQuantity, removeFromCart, clearCart } =
    useCartStore();
  const { addToast } = useToastStore();

  const [couponCode, setCouponCode] = useState('');
  const [discountInfo, setDiscountInfo] = useState(null);
  const [isValidatingCoupon, setIsValidatingCoupon] = useState(false);

  useEffect(() => {
    fetchCart();
  }, []);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;

    try {
      setIsValidatingCoupon(true);
      const res = await orderService.validateCoupon(couponCode.trim(), subtotal);
      if (res.success && res.data) {
        setDiscountInfo(res.data);
        addToast(res.message, 'success');
      }
    } catch (err) {
      addToast(err.message || 'Promo-kod yaroqsiz', 'error');
      setDiscountInfo(null);
    } finally {
      setIsValidatingCoupon(false);
    }
  };

  const shippingCost = subtotal >= 200000 ? 0 : 20000;
  const discountAmount = discountInfo ? discountInfo.discountAmount : 0;
  const totalAmount = Math.max(0, subtotal - discountAmount + shippingCost);

  if (!isLoading && items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16">
        <EmptyState
          icon={ShoppingBag}
          title="Savatingiz hozircha bo‘sh"
          description="Siz hali hech qanday kitob tanlamadingiz. Sara asarlar katalogimizdan o‘zingizga yoqqan kitoblarni toping."
          actionLabel="Katalogga o‘tish"
          onAction={() => navigate('/catalog')}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-4 border-b border-ivory-300 dark:border-ink-800 flex items-center justify-between">
        <div>
          <h1 className="font-serif font-black text-2xl sm:text-3xl text-ink-950 dark:text-ivory-50">
            Xarid savati
          </h1>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
            {items.length} xil kitob tanlandi
          </p>
        </div>
        <button
          onClick={clearCart}
          className="text-xs text-red-600 hover:text-red-700 font-medium transition"
        >
          Savatni tozalash
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Items List */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 overflow-hidden shadow-sm divide-y divide-ivory-200 dark:divide-ink-800">
            {items.map((item) => (
              <div key={item.bookId} className="p-4 sm:p-5 flex gap-4 items-center">
                {/* Book Image */}
                <Link to={`/books/${item.slug}`} className="shrink-0">
                  <img
                    src={item.coverImage}
                    alt={item.title}
                    className="w-16 h-22 sm:w-20 sm:h-28 object-cover rounded shadow border border-ivory-300 dark:border-ink-700"
                  />
                </Link>

                {/* Info */}
                <div className="flex-1 min-w-0 space-y-1">
                  <Link
                    to={`/books/${item.slug}`}
                    className="font-serif font-bold text-sm sm:text-base text-ink-900 dark:text-ivory-50 hover:text-copper-600 truncate block"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs text-ink-500 dark:text-ink-400">{item.author}</p>
                  <div className="text-xs font-semibold text-ink-800 dark:text-ivory-200 pt-1">
                    {formatUZS(item.effectivePrice)}
                  </div>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center border border-ivory-300 dark:border-ink-700 rounded bg-ivory-50 dark:bg-ink-950">
                  <button
                    onClick={() => updateQuantity(item.bookId, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                    className="px-2.5 py-1 text-xs font-bold disabled:opacity-30"
                  >
                    -
                  </button>
                  <span className="px-2 text-xs font-bold text-ink-900 dark:text-ivory-100">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.bookId, item.quantity + 1)}
                    disabled={item.quantity >= item.stock}
                    className="px-2.5 py-1 text-xs font-bold disabled:opacity-30"
                  >
                    +
                  </button>
                </div>

                {/* Subtotal */}
                <div className="text-right min-w-[90px]">
                  <span className="font-serif font-bold text-sm text-ink-900 dark:text-ivory-100 block">
                    {formatUZS(item.subtotal)}
                  </span>
                  <button
                    onClick={() => removeFromCart(item.bookId)}
                    className="text-red-500 hover:text-red-700 p-1 mt-1 transition"
                    title="O‘chirish"
                  >
                    <Trash2 className="w-4 h-4 ml-auto" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/catalog"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-copper-700 dark:text-copper-400 hover:underline pt-2"
          >
            <span>← Xaridni davom ettirish</span>
          </Link>
        </div>

        {/* Order Summary Checkout Card */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 p-6 shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-lg text-ink-950 dark:text-ivory-50 pb-3 border-b border-ivory-200 dark:border-ink-800">
              Buyurtma hisobi
            </h3>

            {/* Promo Code Form */}
            <form onSubmit={handleApplyCoupon} className="space-y-2">
              <label className="block text-xs font-semibold uppercase text-ink-700 dark:text-ink-300">
                Promo-kod (Kupon)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Masalan: ZIYO10"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                  className="w-full text-xs uppercase font-mono rounded border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-950 px-3 py-2 outline-none focus:ring-1 focus:ring-copper-500"
                />
                <Button
                  type="submit"
                  variant="outline"
                  size="sm"
                  isLoading={isValidatingCoupon}
                  className="shrink-0 text-xs"
                >
                  Qo‘llash
                </Button>
              </div>
              {discountInfo && (
                <div className="text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                  <Ticket className="w-3.5 h-3.5" />
                  <span>Promo-kod qabul qilindi: -{formatUZS(discountAmount)}</span>
                </div>
              )}
            </form>

            {/* Line items */}
            <div className="space-y-2 pt-3 border-t border-ivory-200 dark:border-ink-800 text-xs text-ink-700 dark:text-ink-300">
              <div className="flex justify-between">
                <span>Kitoblar summasi:</span>
                <span className="font-semibold text-ink-900 dark:text-ivory-100">
                  {formatUZS(subtotal)}
                </span>
              </div>

              {discountAmount > 0 && (
                <div className="flex justify-between text-burgundy-700 dark:text-burgundy-400 font-medium">
                  <span>Chegirma:</span>
                  <span>-{formatUZS(discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span>Yetkazib berish:</span>
                <span className="font-semibold text-ink-900 dark:text-ivory-100">
                  {shippingCost === 0 ? (
                    <span className="text-emerald-600 font-bold">BEPUL</span>
                  ) : (
                    formatUZS(shippingCost)
                  )}
                </span>
              </div>

              <div className="pt-3 border-t border-ivory-300 dark:border-ink-800 flex justify-between items-center text-sm font-bold text-ink-950 dark:text-ivory-50">
                <span>JAMI SUMMA:</span>
                <span className="font-serif text-xl text-burgundy-800 dark:text-burgundy-400">
                  {formatUZS(totalAmount)}
                </span>
              </div>
            </div>

            <Button
              onClick={() => navigate('/checkout', { state: { couponCode: discountInfo?.code } })}
              variant="primary"
              size="lg"
              className="w-full mt-4"
              icon={ArrowRight}
            >
              Buyurtma berish
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
