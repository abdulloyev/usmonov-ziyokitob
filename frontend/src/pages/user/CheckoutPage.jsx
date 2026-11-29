import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ShieldCheck, Truck, CreditCard, Banknote, CheckCircle, ArrowLeft } from 'lucide-react';
import { useCartStore } from '../../store/useCartStore';
import { useAuthStore } from '../../store/useAuthStore';
import { useToastStore } from '../../store/useToastStore';
import { orderService } from '../../services/orderService';
import { formatUZS } from '../../utils/formatters';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export const CheckoutPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { items, subtotal, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const { addToast } = useToastStore();

  const couponCode = location.state?.couponCode || '';

  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    city: user?.address?.city || 'Toshkent',
    address: user?.address?.street || '',
    zipCode: user?.address?.zipCode || '',
  });

  const [paymentMethod, setPaymentMethod] = useState('naqd');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (items.length === 0) {
    navigate('/cart');
    return null;
  }

  const shippingCost = subtotal >= 200000 ? 0 : 20000;
  const estimatedTotal = subtotal + shippingCost;

  const handleSubmitOrder = async (e) => {
    e.preventDefault();

    if (!shippingAddress.fullName || !shippingAddress.phone || !shippingAddress.address) {
      addToast('Iltimos, yetkazib berish manzilini to‘liq to‘ldiring', 'error');
      return;
    }

    try {
      setIsSubmitting(true);
      const orderPayload = {
        items: items.map((i) => ({ bookId: i.bookId, quantity: i.quantity })),
        shippingAddress,
        paymentMethod,
        couponCode: couponCode || undefined,
        notes,
      };

      const res = await orderService.createOrder(orderPayload);
      if (res.success && res.data) {
        addToast('Buyurtmangiz muvaffaqiyatli qabul qilindi!', 'success');
        clearCart();
        navigate(`/orders/${res.data.orderId}`);
      }
    } catch (err) {
      addToast(err.message || 'Buyurtma rasmiylashtirishda xatolik yuz berdi', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="pb-4 border-b border-ivory-300 dark:border-ink-800">
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-ink-950 dark:text-ivory-50">
          Buyurtmani rasmiylashtirish
        </h1>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
          Yetkazib berish ma’lumotlarini kiriting va qulay to‘lov usulini tanlang
        </p>
      </div>

      <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form: Shipping + Payment */}
        <div className="lg:col-span-8 space-y-6">
          {/* Shipping Address */}
          <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-ivory-200 dark:border-ink-800 font-serif font-bold text-base text-ink-900 dark:text-ivory-100">
              <Truck className="w-5 h-5 text-copper-600" />
              <span>1. Yetkazib berish manzili</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Qabul qiluvchi ismi va familiyasi"
                required
                value={shippingAddress.fullName}
                onChange={(e) =>
                  setShippingAddress({ ...shippingAddress, fullName: e.target.value })
                }
                placeholder="Alisher Navoiy"
              />
              <Input
                label="Telefon raqami"
                required
                value={shippingAddress.phone}
                onChange={(e) =>
                  setShippingAddress({ ...shippingAddress, phone: e.target.value })
                }
                placeholder="+998 90 123 45 67"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-ink-200 mb-1.5">
                  Shahar / Viloyat
                </label>
                <select
                  value={shippingAddress.city}
                  onChange={(e) =>
                    setShippingAddress({ ...shippingAddress, city: e.target.value })
                  }
                  className="w-full text-xs rounded-md border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 p-2.5 focus:ring-1 focus:ring-copper-500 outline-none"
                >
                  <option value="Toshkent">Toshkent shahri</option>
                  <option value="Samarqand">Samarqand viloyati</option>
                  <option value="Buxoro">Buxoro viloyati</option>
                  <option value="Andijon">Andijon viloyati</option>
                  <option value="Farg‘ona">Farg‘ona viloyati</option>
                  <option value="Namangan">Namangan viloyati</option>
                  <option value="Qashqadaryo">Qashqadaryo viloyati</option>
                  <option value="Surxondaryo">Surxondaryo viloyati</option>
                  <option value="Xorazm">Xorazm viloyati</option>
                  <option value="Navoiy">Navoiy viloyati</option>
                  <option value="Jizzax">Jizzax viloyati</option>
                  <option value="Sirdaryo">Sirdaryo viloyati</option>
                  <option value="Qoraqalpog‘iston">Qoraqalpog‘iston Resp.</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <Input
                  label="Aniq manzil (Ko‘cha, uy, xonadon)"
                  required
                  value={shippingAddress.address}
                  onChange={(e) =>
                    setShippingAddress({ ...shippingAddress, address: e.target.value })
                  }
                  placeholder="Navoiy ko‘chasi, 24-uy, 12-xonadon"
                />
              </div>
            </div>

            <Input
              label="Kuryer uchun qo‘shimcha eslatma (ixtiyoriy)"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Masalan: Domofon kodi 45, eshik oldida qo‘ng‘iroq qiling"
            />
          </div>

          {/* Payment Method Selector */}
          <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-ivory-200 dark:border-ink-800 font-serif font-bold text-base text-ink-900 dark:text-ivory-100">
              <CreditCard className="w-5 h-5 text-copper-600" />
              <span>2. To‘lov usuli</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Cash option */}
              <label
                className={`flex flex-col p-4 rounded-md border cursor-pointer transition select-none ${
                  paymentMethod === 'naqd'
                    ? 'border-burgundy-700 bg-burgundy-50/50 dark:bg-burgundy-950/20 ring-1 ring-burgundy-700'
                    : 'border-ivory-300 dark:border-ink-800 hover:bg-ivory-100 dark:hover:bg-ink-950'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="naqd"
                  checked={paymentMethod === 'naqd'}
                  onChange={() => setPaymentMethod('naqd')}
                  className="sr-only"
                />
                <Banknote className="w-5 h-5 text-copper-600 mb-2" />
                <span className="font-bold text-xs text-ink-900 dark:text-ivory-100">
                  Naqd pul
                </span>
                <span className="text-[11px] text-ink-500 mt-1">
                  Kuryer buyurtmani yetkazganda to‘lash
                </span>
              </label>

              {/* Card option */}
              <label
                className={`flex flex-col p-4 rounded-md border cursor-pointer transition select-none ${
                  paymentMethod === 'karta'
                    ? 'border-burgundy-700 bg-burgundy-50/50 dark:bg-burgundy-950/20 ring-1 ring-burgundy-700'
                    : 'border-ivory-300 dark:border-ink-800 hover:bg-ivory-100 dark:hover:bg-ink-950'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="karta"
                  checked={paymentMethod === 'karta'}
                  onChange={() => setPaymentMethod('karta')}
                  className="sr-only"
                />
                <CreditCard className="w-5 h-5 text-copper-600 mb-2" />
                <span className="font-bold text-xs text-ink-900 dark:text-ivory-100">
                  Bank kartasi
                </span>
                <span className="text-[11px] text-ink-500 mt-1">
                  Uzcard, Humo, Visa yoki Mastercard
                </span>
              </label>

              {/* Test Pay option */}
              <label
                className={`flex flex-col p-4 rounded-md border cursor-pointer transition select-none ${
                  paymentMethod === 'test_pay'
                    ? 'border-burgundy-700 bg-burgundy-50/50 dark:bg-burgundy-950/20 ring-1 ring-burgundy-700'
                    : 'border-ivory-300 dark:border-ink-800 hover:bg-ivory-100 dark:hover:bg-ink-950'
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="test_pay"
                  checked={paymentMethod === 'test_pay'}
                  onChange={() => setPaymentMethod('test_pay')}
                  className="sr-only"
                />
                <CheckCircle className="w-5 h-5 text-emerald-600 mb-2" />
                <span className="font-bold text-xs text-ink-900 dark:text-ivory-100">
                  Test to‘lov
                </span>
                <span className="text-[11px] text-ink-500 mt-1">
                  Darhol «To‘langan» holatiga o‘tadi
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* Right Order Review Box */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 p-6 shadow-sm space-y-4">
            <h3 className="font-serif font-bold text-lg text-ink-950 dark:text-ivory-50 pb-3 border-b border-ivory-200 dark:border-ink-800">
              Buyurtma tarkibi
            </h3>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1 text-xs">
              {items.map((item) => (
                <div key={item.bookId} className="flex justify-between items-center gap-2">
                  <div className="truncate">
                    <span className="font-medium text-ink-900 dark:text-ivory-100 block truncate">
                      {item.title}
                    </span>
                    <span className="text-ink-500">
                      {item.quantity} x {formatUZS(item.effectivePrice)}
                    </span>
                  </div>
                  <span className="font-bold shrink-0">{formatUZS(item.subtotal)}</span>
                </div>
              ))}
            </div>

            <div className="space-y-2 pt-3 border-t border-ivory-200 dark:border-ink-800 text-xs">
              <div className="flex justify-between">
                <span className="text-ink-500">Oraliq summa:</span>
                <span className="font-semibold">{formatUZS(subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-ink-500">Yetkazib berish:</span>
                <span className="font-semibold">
                  {shippingCost === 0 ? 'BEPUL' : formatUZS(shippingCost)}
                </span>
              </div>
              {couponCode && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Kupon:</span>
                  <span>{couponCode}</span>
                </div>
              )}
              <div className="pt-3 border-t border-ivory-300 dark:border-ink-800 flex justify-between items-center text-sm font-bold">
                <span>To‘lanishi kerak:</span>
                <span className="font-serif text-xl text-burgundy-800 dark:text-burgundy-400">
                  {formatUZS(estimatedTotal)}
                </span>
              </div>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={isSubmitting}
              className="w-full mt-4"
            >
              Buyurtmani tasdiqlash
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
};
