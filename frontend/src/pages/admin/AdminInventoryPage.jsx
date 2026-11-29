import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Warehouse, Plus, Minus, AlertTriangle, Search, History } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { useToastStore } from '../../store/useToastStore';

export const AdminInventoryPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToast } = useToastStore();

  const [books, setBooks] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(searchParams.get('lowStockOnly') === 'true');
  const [adjustModal, setAdjustModal] = useState(null);
  const [adjustType, setAdjustType] = useState('kirim');
  const [adjustQty, setAdjustQty] = useState('5');
  const [adjustReason, setAdjustReason] = useState('Yangi partiya kirimi');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchInventory = async () => {
    try {
      setIsLoading(true);
      const res = await adminService.getInventory({
        lowStockOnly: lowStockOnly ? 'true' : undefined,
        search: search || undefined,
      });
      if (res.success && res.data) {
        setBooks(res.data.books || []);
        setTransactions(res.data.recentTransactions || []);
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, [lowStockOnly, search]);

  const handleAdjustSubmit = async (e) => {
    e.preventDefault();
    if (!adjustModal) return;

    try {
      setIsSubmitting(true);
      const res = await adminService.adjustInventory({
        bookId: adjustModal._id,
        type: adjustType,
        quantity: Number(adjustQty),
        reason: adjustReason,
      });
      if (res.success) {
        addToast(res.message, 'success');
        setAdjustModal(null);
        fetchInventory();
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-ivory-300 dark:border-ink-800">
        <h1 className="font-serif font-black text-2xl text-ink-950 dark:text-ivory-50">
          Ombor & Zaxiralar boshqaruvi
        </h1>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
          Ombordagi kitoblar qoldig‘i, kam qolgan tovarlar va kirim-chiqim audit tarixi
        </p>
      </div>

      {/* Filter and Search */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold select-none">
            <input
              type="checkbox"
              checked={lowStockOnly}
              onChange={(e) => setLowStockOnly(e.target.checked)}
              className="rounded text-copper-600 focus:ring-copper-500 h-4 w-4"
            />
            <span className="text-amber-800 dark:text-amber-300">
              Faqat kam qolgan kitoblar (ogohlantirish)
            </span>
          </label>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Kitob yoki ISBN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs rounded-md border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 pl-9 pr-3 py-2 outline-none focus:ring-1 focus:ring-copper-500"
          />
        </div>
      </div>

      {/* Books Stock Table */}
      <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-ivory-100 dark:bg-ink-950 text-ink-700 dark:text-ink-300 uppercase tracking-wider font-semibold border-b border-ivory-200 dark:border-ink-800">
              <tr>
                <th className="py-3 px-4">Kitob nomi</th>
                <th className="py-3 px-4">ISBN</th>
                <th className="py-3 px-4">Kategoriya</th>
                <th className="py-3 px-4">Zaxira (Hozir)</th>
                <th className="py-3 px-4">Minimal limit</th>
                <th className="py-3 px-4 text-right">Zaxirani o‘zgartirish</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200 dark:divide-ink-800">
              {books.map((b) => (
                <tr key={b._id} className="hover:bg-ivory-50 dark:hover:bg-ink-800/40">
                  <td className="py-3 px-4 font-bold text-ink-900 dark:text-ivory-100">{b.title}</td>
                  <td className="py-3 px-4 font-mono text-[11px]">{b.isbn}</td>
                  <td className="py-3 px-4">{b.category?.name || '—'}</td>
                  <td className="py-3 px-4">
                    <Badge variant={b.stock <= b.lowStockLimit ? 'danger' : 'success'}>
                      {b.stock} ta
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-ink-500">{b.lowStockLimit} ta</td>
                  <td className="py-3 px-4 text-right">
                    <Button
                      onClick={() => {
                        setAdjustModal(b);
                        setAdjustQty('5');
                        setAdjustType('kirim');
                        setAdjustReason('Yangi partiya kirimi');
                      }}
                      variant="outline"
                      size="sm"
                    >
                      Kirim / Chiqim
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Log Transactions Table */}
      <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 font-serif font-bold text-base text-ink-900 dark:text-ivory-100">
          <History className="w-5 h-5 text-copper-600" />
          <span>Ombor harakatlari audit tarixi (Oxirgi 30 ta)</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-ivory-100 dark:bg-ink-950 text-ink-700 dark:text-ink-300 uppercase tracking-wider font-semibold border-b border-ivory-200 dark:border-ink-800">
              <tr>
                <th className="py-2.5 px-3">Sana</th>
                <th className="py-2.5 px-3">Kitob</th>
                <th className="py-2.5 px-3">Amal</th>
                <th className="py-2.5 px-3">Miqdor</th>
                <th className="py-2.5 px-3">Oldingi → Yangi</th>
                <th className="py-2.5 px-3">Sabab</th>
                <th className="py-2.5 px-3">Mas’ul</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200 dark:divide-ink-800">
              {transactions.map((t) => (
                <tr key={t._id}>
                  <td className="py-2.5 px-3 text-ink-400">{formatDate(t.createdAt)}</td>
                  <td className="py-2.5 px-3 font-medium">{t.book?.title}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`uppercase text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        t.type.includes('kirim') || t.type === 'qaytarish'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {t.type}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-bold">{t.quantity} ta</td>
                  <td className="py-2.5 px-3 text-ink-500">
                    {t.previousStock} ta → <span className="font-bold">{t.newStock} ta</span>
                  </td>
                  <td className="py-2.5 px-3 text-ink-600 dark:text-ink-400">{t.reason}</td>
                  <td className="py-2.5 px-3 text-ink-500">{t.performedBy?.name || 'Tizim'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Modal */}
      <Modal
        isOpen={!!adjustModal}
        onClose={() => setAdjustModal(null)}
        title={`Ombor zaxirasini o‘zgartirish: ${adjustModal?.title}`}
      >
        <form onSubmit={handleAdjustSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-xs font-semibold uppercase text-ink-700 dark:text-ink-200 mb-1.5">
              Amal turi
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setAdjustType('kirim')}
                className={`py-2 px-3 rounded font-bold border ${
                  adjustType === 'kirim'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'border-ivory-300 dark:border-ink-700'
                }`}
              >
                + Kirim (Qo‘shish)
              </button>
              <button
                type="button"
                onClick={() => setAdjustType('chiqim')}
                className={`py-2 px-3 rounded font-bold border ${
                  adjustType === 'chiqim'
                    ? 'bg-red-700 text-white border-red-700'
                    : 'border-ivory-300 dark:border-ink-700'
                }`}
              >
                - Chiqim (Kamaytirish)
              </button>
            </div>
          </div>

          <Input
            label="Miqdor (dona)"
            type="number"
            required
            min="1"
            value={adjustQty}
            onChange={(e) => setAdjustQty(e.target.value)}
          />

          <Input
            label="Sabab / Asos"
            required
            value={adjustReason}
            onChange={(e) => setAdjustReason(e.target.value)}
            placeholder="Keltirilgan yangi partiya / brak / inventarizatsiya"
          />

          <Button type="submit" variant="primary" size="md" isLoading={isSubmitting} className="w-full">
            Zaxirani yangilash
          </Button>
        </form>
      </Modal>
    </div>
  );
};
