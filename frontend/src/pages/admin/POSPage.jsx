import React, { useEffect, useState, useRef } from 'react';
import {
  Search,
  Barcode,
  ShoppingBag,
  Trash2,
  Printer,
  CreditCard,
  Banknote,
  RotateCcw,
  CheckCircle2,
  Lock,
  Unlock,
  AlertTriangle,
  FileText,
  User,
  Plus,
  Minus,
} from 'lucide-react';
import { posService } from '../../services/posService';
import { usePOSStore } from '../../store/usePOSStore';
import { useToastStore } from '../../store/useToastStore';
import { formatUZS } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { ReceiptView } from '../../components/receipt/ReceiptView';

export const POSPage = () => {
  const { addToast } = useToastStore();
  const {
    cart,
    customer,
    paymentMethod,
    cashReceived,
    discountAmount,
    session,
    setSession,
    setCustomer,
    setPaymentMethod,
    setCashReceived,
    setDiscountAmount,
    addToCart,
    updateQuantity,
    setCustomDiscount,
    removeItem,
    clearPOSCart,
    getSubtotal,
    getTotal,
    getChange,
  } = usePOSStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // Modals
  const [receiptModal, setReceiptModal] = useState(null);
  const [openSessionModal, setOpenSessionModal] = useState(false);
  const [closeSessionModal, setCloseSessionModal] = useState(false);
  const [dailyReportModal, setDailyReportModal] = useState(null);

  // Form states for sessions
  const [openingFloatInput, setOpeningFloatInput] = useState('300000');
  const [closingFloatInput, setClosingFloatInput] = useState('');

  const searchInputRef = useRef(null);

  // 1. Check session & fetch recent books
  const checkSession = async () => {
    try {
      const res = await posService.getSession();
      if (res.success && res.data) {
        setSession(res.data);
      } else {
        setSession(null);
      }
    } catch {
      setSession(null);
    }
  };

  const performSearch = async (q = '') => {
    try {
      setIsSearching(true);
      const res = await posService.searchBooks(q);
      if (res.success) {
        setSearchResults(res.data || []);
      }
    } catch (err) {
      console.error('POS search error:', err);
    } finally {
      setIsSearching(false);
    }
  };

  useEffect(() => {
    checkSession();
    performSearch('');
    if (searchInputRef.current) searchInputRef.current.focus();
  }, []);

  const handleSearchChange = (e) => {
    const q = e.target.value;
    setSearchQuery(q);
    performSearch(q);
  };

  // Barcode enter scanner auto-add
  const handleSearchKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      if (searchResults.length === 1) {
        handleAddItem(searchResults[0]);
        setSearchQuery('');
        performSearch('');
      }
    }
  };

  const handleAddItem = (book) => {
    try {
      addToCart(book);
      addToast(`"${book.title}" kassa savatiga qo‘shildi`, 'success', 2000);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Open session
  const handleOpenSession = async (e) => {
    e.preventDefault();
    try {
      const res = await posService.openSession({ openingFloat: Number(openingFloatInput) });
      if (res.success) {
        setSession(res.data);
        setOpenSessionModal(false);
        addToast('Kassa smenasi ochildi', 'success');
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Close session
  const handleCloseSession = async (e) => {
    e.preventDefault();
    try {
      const res = await posService.closeSession({ closingFloat: Number(closingFloatInput) });
      if (res.success) {
        setSession(null);
        setCloseSessionModal(false);
        addToast('Kassa smenasi yopildi va hisobot chiqarildi', 'success');
        // Show report
        const repRes = await posService.getDailyReport();
        if (repRes.success) setDailyReportModal(repRes.report);
      }
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  // Process Checkout
  const handleCheckout = async () => {
    if (cart.length === 0) {
      addToast('Kassa savatiga mahsulot qo‘shing', 'error');
      return;
    }

    const total = getTotal();
    if (paymentMethod === 'naqd' && cashReceived < total) {
      addToast(`Mijoz bergan pul yetarli emas (${formatUZS(cashReceived)} < ${formatUZS(total)})`, 'error');
      return;
    }

    try {
      setIsCheckingOut(true);
      const payload = {
        customerId: customer.id,
        customerName: customer.name,
        customerPhone: customer.phone,
        items: cart.map((item) => ({
          bookId: item.book._id,
          quantity: item.quantity,
          customDiscount: item.customDiscount,
        })),
        paymentMethod,
        cashReceived: paymentMethod === 'naqd' ? cashReceived : total,
        discountAmount,
      };

      const res = await posService.checkoutSale(payload);
      if (res.success && res.data) {
        addToast('Sotuv muvaffaqiyatli amalga oshirildi!', 'success');
        setReceiptModal(res.data.receipt);
        clearPOSCart();
        performSearch(searchQuery); // refresh stock
        checkSession();
      }
    } catch (err) {
      addToast(err.message || 'Sotuvni yakunlashda xatolik', 'error');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleShowDailyReport = async () => {
    try {
      const res = await posService.getDailyReport();
      if (res.success) setDailyReportModal(res.report);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const subtotal = getSubtotal();
  const total = getTotal();
  const change = getChange();

  return (
    <div className="space-y-4">
      {/* Kassa Top Controls & Session Status Bar */}
      <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-3.5 h-3.5 rounded-full ${
              session ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'
            }`}
          />
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-sm text-ink-900 dark:text-ivory-100">
                Kassa Holati: {session ? 'Smena ochiq' : 'Smena yopiq'}
              </span>
              {session && (
                <span className="font-mono text-xs text-copper-700 dark:text-copper-400 font-bold">
                  ({session.sessionNumber})
                </span>
              )}
            </div>
            {session && (
              <span className="text-[11px] text-ink-500">
                Kassir: {session.openedBy?.name} | Naqd savdo: {formatUZS(session.totalSalesCash || 0)}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={handleShowDailyReport}
            variant="outline"
            size="sm"
            icon={FileText}
          >
            Kunlik Z-Hisobot
          </Button>

          {session ? (
            <Button
              onClick={() => setCloseSessionModal(true)}
              variant="danger"
              size="sm"
              icon={Lock}
            >
              Smenani yopish
            </Button>
          ) : (
            <Button
              onClick={() => setOpenSessionModal(true)}
              variant="primary"
              size="sm"
              icon={Unlock}
            >
              Yangi smena ochish
            </Button>
          )}
        </div>
      </div>

      {/* Main POS Interface: Split 7 cols (catalog) & 5 cols (register cart) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left Side: Product Search & Quick Picker */}
        <div className="lg:col-span-7 space-y-3">
          {/* Barcode & Search input */}
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-copper-600">
              <Barcode className="w-5 h-5" />
            </div>
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Shtrix-kod skaneri, ISBN yoki kitob nomi bilan qidiring..."
              value={searchQuery}
              onChange={handleSearchChange}
              onKeyDown={handleSearchKeyDown}
              className="w-full text-xs sm:text-sm pl-11 pr-4 py-2.5 rounded-md border-2 border-copper-400/60 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-900 dark:text-ivory-100 shadow-sm focus:outline-none focus:border-copper-600"
            />
          </div>

          {/* Search Result Items Grid */}
          <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 p-4 shadow-sm min-h-[480px]">
            <div className="flex justify-between items-center text-xs font-bold text-ink-500 uppercase pb-2 mb-3 border-b border-ivory-200 dark:border-ink-800">
              <span>Mahsulotlar katalogi ({searchResults.length})</span>
              <span className="text-[10px] text-ink-400">Savatga qo‘shish uchun bosing</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[500px] overflow-y-auto pr-1">
              {searchResults.map((b) => {
                const effectivePrice = b.discountPrice && b.discountPrice > 0 ? b.discountPrice : b.price;
                const isOut = b.stock <= 0;
                return (
                  <button
                    key={b._id}
                    onClick={() => handleAddItem(b)}
                    disabled={isOut}
                    type="button"
                    className="p-2.5 rounded border border-ivory-300 dark:border-ink-800 bg-ivory-50/50 dark:bg-ink-950 text-left flex flex-col justify-between hover:border-copper-500 hover:shadow transition active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed group"
                  >
                    <div className="space-y-1">
                      <div className="flex justify-between items-start gap-1">
                        <span className="text-[10px] font-mono font-bold text-copper-700 dark:text-copper-400 truncate">
                          {b.isbn || b.barcode}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1 py-0.5 rounded ${
                            b.stock > 5 ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {b.stock} ta
                        </span>
                      </div>
                      <h5 className="font-serif font-bold text-xs line-clamp-2 text-ink-900 dark:text-ivory-100 group-hover:text-copper-600">
                        {b.title}
                      </h5>
                      <p className="text-[10px] text-ink-500 truncate">{b.author}</p>
                    </div>

                    <div className="pt-2 mt-2 border-t border-ivory-200 dark:border-ink-800 flex justify-between items-center">
                      <span className="font-bold text-xs text-ink-900 dark:text-ivory-100">
                        {formatUZS(effectivePrice)}
                      </span>
                      <Plus className="w-3.5 h-3.5 text-copper-600" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Cash Register Cart & Instant Billing */}
        <div className="lg:col-span-5 bg-white dark:bg-ink-900 rounded-lg border-2 border-copper-500/40 dark:border-ink-800 p-4 shadow-md flex flex-col justify-between">
          <div className="space-y-3">
            {/* Customer selector bar */}
            <div className="flex items-center justify-between pb-3 border-b border-ivory-200 dark:border-ink-800 text-xs">
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-copper-600" />
                <input
                  type="text"
                  placeholder="Mijoz ismi (standart: Mehmon)"
                  value={customer.name}
                  onChange={(e) => setCustomer({ ...customer, name: e.target.value })}
                  className="rounded border border-ivory-300 dark:border-ink-700 px-2 py-1 text-xs outline-none focus:ring-1 focus:ring-copper-500 w-36"
                />
              </div>
              <button
                onClick={clearPOSCart}
                className="text-red-500 hover:text-red-700 font-bold text-xs"
              >
                Savatni tozalash
              </button>
            </div>

            {/* Cart Items List */}
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1 divide-y divide-ivory-200 dark:divide-ink-800 text-xs">
              {cart.length === 0 ? (
                <div className="text-center py-12 text-ink-400">
                  <ShoppingBag className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>Kassa savati bo‘sh</p>
                  <p className="text-[11px] mt-0.5">Chap tarafdan kitob tanlang</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item.book._id} className="pt-2 first:pt-0 space-y-1">
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-ink-900 dark:text-ivory-100 truncate max-w-[200px]">
                        {item.book.title}
                      </span>
                      <span className="font-bold text-copper-700 dark:text-copper-400">
                        {formatUZS(item.subtotal)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      {/* Qty controls */}
                      <div className="flex items-center border border-ivory-300 dark:border-ink-700 rounded">
                        <button
                          onClick={() => updateQuantity(item.book._id, item.quantity - 1)}
                          className="px-2 py-0.5 text-xs font-bold"
                        >
                          -
                        </button>
                        <span className="px-2 font-bold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.book._id, item.quantity + 1)}
                          className="px-2 py-0.5 text-xs font-bold"
                        >
                          +
                        </button>
                      </div>

                      {/* Custom discount per item */}
                      <div className="flex items-center gap-1">
                        <span className="text-[10px] text-ink-400">Dona chegirma:</span>
                        <input
                          type="number"
                          min="0"
                          value={item.customDiscount || ''}
                          onChange={(e) => setCustomDiscount(item.book._id, e.target.value)}
                          placeholder="0"
                          className="w-16 rounded border border-ivory-300 dark:border-ink-700 px-1.5 py-0.5 text-[11px] text-right"
                        />
                      </div>

                      {/* Delete item */}
                      <button
                        onClick={() => removeItem(item.book._id)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Bottom Financial & Payment Section */}
          <div className="pt-4 mt-4 border-t-2 border-ivory-200 dark:border-ink-800 space-y-3">
            {/* General Discount */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-ink-500">Umumiy kassa chegirmasi:</span>
              <input
                type="number"
                min="0"
                value={discountAmount || ''}
                onChange={(e) => setDiscountAmount(e.target.value)}
                placeholder="0 so‘m"
                className="w-28 rounded border border-ivory-300 dark:border-ink-700 px-2 py-1 text-xs text-right font-bold"
              />
            </div>

            {/* Total Display */}
            <div className="p-3 rounded bg-ivory-200/70 dark:bg-ink-950 flex justify-between items-center">
              <span className="font-serif font-bold text-sm text-ink-900 dark:text-ivory-100">
                JAMI TO‘LOV:
              </span>
              <span className="font-serif font-black text-2xl text-burgundy-800 dark:text-burgundy-400">
                {formatUZS(total)}
              </span>
            </div>

            {/* Payment Method Selector */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => setPaymentMethod('naqd')}
                className={`py-2 px-3 rounded border font-bold flex items-center justify-center gap-1.5 transition ${
                  paymentMethod === 'naqd'
                    ? 'bg-burgundy-800 text-white border-burgundy-800'
                    : 'border-ivory-300 dark:border-ink-700'
                }`}
              >
                <Banknote className="w-4 h-4" />
                <span>Naqd pul</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('karta')}
                className={`py-2 px-3 rounded border font-bold flex items-center justify-center gap-1.5 transition ${
                  paymentMethod === 'karta'
                    ? 'bg-copper-600 text-white border-copper-600'
                    : 'border-ivory-300 dark:border-ink-700'
                }`}
              >
                <CreditCard className="w-4 h-4" />
                <span>Karta (Terminal)</span>
              </button>
            </div>

            {/* Cash Received & Auto Change Calculation */}
            {paymentMethod === 'naqd' && (
              <div className="space-y-2 p-2.5 rounded bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-amber-900 dark:text-amber-200">
                    Berilgan naqd pul:
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={cashReceived || ''}
                    onChange={(e) => setCashReceived(e.target.value)}
                    placeholder="Masalan: 100000"
                    className="w-32 rounded border border-amber-300 dark:border-amber-700 px-2 py-1 text-right font-bold text-sm bg-white dark:bg-ink-900"
                  />
                </div>
                <div className="flex items-center justify-between text-sm font-bold pt-1 border-t border-amber-200 dark:border-amber-800">
                  <span className="text-amber-900 dark:text-amber-200">Qaytim (Mijozga):</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-serif text-lg">
                    {formatUZS(change)}
                  </span>
                </div>
              </div>
            )}

            {/* Complete Sale CTA */}
            <Button
              onClick={handleCheckout}
              disabled={cart.length === 0 || isCheckingOut}
              isLoading={isCheckingOut}
              variant="primary"
              size="lg"
              className="w-full text-sm font-bold shadow-md"
              icon={CheckCircle2}
            >
              Sotuvni yakunlash va Chek chiqarish
            </Button>
          </div>
        </div>
      </div>

      {/* Printable Receipt Modal */}
      <Modal
        isOpen={!!receiptModal}
        onClose={() => setReceiptModal(null)}
        title="Kassa Sotuv Cheki"
        maxWidth="max-w-md"
      >
        {receiptModal && <ReceiptView receipt={receiptModal} />}
      </Modal>

      {/* Open Session Modal */}
      <Modal
        isOpen={openSessionModal}
        onClose={() => setOpenSessionModal(false)}
        title="Yangi kassa smenasini ochish"
      >
        <form onSubmit={handleOpenSession} className="space-y-4">
          <Input
            label="Kassadagi boshlang‘ich naqd pul (so‘m)"
            type="number"
            required
            value={openingFloatInput}
            onChange={(e) => setOpeningFloatInput(e.target.value)}
          />
          <Button type="submit" variant="primary" size="md" className="w-full">
            Smenani tasdiqlash va ochish
          </Button>
        </form>
      </Modal>

      {/* Close Session Modal */}
      <Modal
        isOpen={closeSessionModal}
        onClose={() => setCloseSessionModal(false)}
        title="Kassa smenasini yopish"
      >
        <form onSubmit={handleCloseSession} className="space-y-4">
          <p className="text-xs text-ink-600 dark:text-ink-400">
            Smena yopilgandan so‘ng barcha savdolar hisoblanadi va kunlik hisobot shakllantiriladi.
          </p>
          <Input
            label="Kassadagi yakuniy naqd pul miqdori (so‘m)"
            type="number"
            required
            placeholder="0"
            value={closingFloatInput}
            onChange={(e) => setClosingFloatInput(e.target.value)}
          />
          <Button type="submit" variant="danger" size="md" className="w-full">
            Smenani yopish va Z-Hisobot chiqarish
          </Button>
        </form>
      </Modal>

      {/* Daily Report Z-Modal */}
      <Modal
        isOpen={!!dailyReportModal}
        onClose={() => setDailyReportModal(null)}
        title="Kunlik Kassa Z-Hisoboti"
        maxWidth="max-w-md"
      >
        {dailyReportModal && (
          <div className="font-mono text-xs space-y-3 p-2 bg-white text-ink-950">
            <div className="text-center pb-2 border-b border-dashed border-gray-400">
              <h4 className="font-serif font-bold text-sm">ZiyoKitob Kassa Hisoboti</h4>
              <p className="text-[11px] text-gray-500">Sana: {dailyReportModal.date}</p>
            </div>
            <div className="space-y-1.5 py-2 border-b border-dashed border-gray-400">
              <div className="flex justify-between">
                <span>Jami tranzaksiyalar:</span>
                <span className="font-bold">{dailyReportModal.totalTransactions} ta</span>
              </div>
              <div className="flex justify-between">
                <span>Yakunlangan sotuvlar:</span>
                <span className="font-bold text-emerald-600">{dailyReportModal.completedSales} ta</span>
              </div>
              <div className="flex justify-between">
                <span>Qaytarilgan sotuvlar:</span>
                <span className="font-bold text-red-600">{dailyReportModal.refundedSales} ta</span>
              </div>
            </div>
            <div className="space-y-1.5 py-2 border-b border-dashed border-gray-400">
              <div className="flex justify-between">
                <span>Naqd pul tushumi:</span>
                <span className="font-bold">{formatUZS(dailyReportModal.totalCash)}</span>
              </div>
              <div className="flex justify-between">
                <span>Karta tushumi:</span>
                <span className="font-bold">{formatUZS(dailyReportModal.totalCard)}</span>
              </div>
              <div className="flex justify-between">
                <span>Qilingan chegirmalar:</span>
                <span className="text-red-600">-{formatUZS(dailyReportModal.totalDiscount)}</span>
              </div>
            </div>
            <div className="flex justify-between font-bold text-sm pt-2">
              <span>SOF DAROMAD:</span>
              <span className="text-emerald-700">{formatUZS(dailyReportModal.totalRevenue)}</span>
            </div>
            <div className="pt-4 no-print">
              <Button onClick={() => window.print()} variant="primary" size="sm" className="w-full">
                Hisobotni chop etish
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
