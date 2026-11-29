import React, { useEffect, useState } from 'react';
import { PlusCircle, Trash2, Ticket } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { formatDate } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Modal } from '../../components/common/Modal';
import { useToastStore } from '../../store/useToastStore';

export const AdminCouponsPage = () => {
  const { addToast } = useToastStore();
  const [coupons, setCoupons] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    code: '',
    discountType: 'foiz',
    discountValue: 10,
    minOrderAmount: 100000,
    maxDiscountAmount: 30000,
    endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
    usageLimit: 100,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCoupons = async () => {
    try {
      const res = await orderService.getAllCoupons();
      if (res.success) setCoupons(res.data || []);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await orderService.createCoupon({
        ...form,
        discountValue: Number(form.discountValue),
        minOrderAmount: Number(form.minOrderAmount),
        maxDiscountAmount: form.maxDiscountAmount ? Number(form.maxDiscountAmount) : null,
        usageLimit: Number(form.usageLimit),
      });
      addToast(res.message, 'success');
      setModalOpen(false);
      fetchCoupons();
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Haqiqatan ham ushbu promo-kodni o‘chirmoqchimisiz?')) return;
    try {
      const res = await orderService.deleteCoupon(id);
      addToast(res.message, 'success');
      fetchCoupons();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-ivory-300 dark:border-ink-800 gap-4">
        <div>
          <h1 className="font-serif font-black text-2xl text-ink-950 dark:text-ivory-50">
            Promo-kodlar boshqaruvi
          </h1>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
            Mijozlar uchun chegirma kuponlarini yaratish va amal qilish muddatlarini nazorat qilish
          </p>
        </div>

        <Button onClick={() => setModalOpen(true)} variant="primary" size="sm" icon={PlusCircle}>
          Yangi promo-kod
        </Button>
      </div>

      <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-ivory-100 dark:bg-ink-950 text-ink-700 dark:text-ink-300 uppercase tracking-wider font-semibold border-b border-ivory-200 dark:border-ink-800">
              <tr>
                <th className="py-3 px-4">Kupon kodi</th>
                <th className="py-3 px-4">Chegirma qiymati</th>
                <th className="py-3 px-4">Minimal xarid</th>
                <th className="py-3 px-4">Muddati</th>
                <th className="py-3 px-4">Ishlatildi / Limit</th>
                <th className="py-3 px-4">Holat</th>
                <th className="py-3 px-4 text-right">O‘chirish</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200 dark:divide-ink-800">
              {coupons.map((c) => (
                <tr key={c._id} className="hover:bg-ivory-50 dark:hover:bg-ink-800/40">
                  <td className="py-3 px-4 font-mono font-bold text-copper-700 dark:text-copper-400 text-sm">
                    {c.code}
                  </td>
                  <td className="py-3 px-4 font-bold">
                    {c.discountType === 'foiz' ? `${c.discountValue}%` : `${c.discountValue.toLocaleString()} so‘m`}
                  </td>
                  <td className="py-3 px-4">{c.minOrderAmount ? `${c.minOrderAmount.toLocaleString()} so‘m` : 'Cheklovsiz'}</td>
                  <td className="py-3 px-4 text-ink-500">{formatDate(c.endDate, false)}</td>
                  <td className="py-3 px-4">
                    {c.usedCount} / {c.usageLimit}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${c.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'}`}>
                      {c.isActive ? 'Faol' : 'Nofaol'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button onClick={() => handleDelete(c._id)} className="p-1 rounded text-red-500 hover:bg-red-50">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Yangi promo-kod yaratish">
        <form onSubmit={handleCreateCoupon} className="space-y-4 text-xs">
          <Input
            label="Kupon kodi"
            required
            value={form.code}
            onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
            placeholder="BAHOR20"
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-ink-700 dark:text-ink-200 mb-1.5">
                Chegirma turi
              </label>
              <select
                value={form.discountType}
                onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                className="w-full text-xs rounded border border-ivory-300 dark:border-ink-700 p-2 bg-white dark:bg-ink-900"
              >
                <option value="foiz">Foiz (%)</option>
                <option value="aniq_summa">Aniq summa (so‘m)</option>
              </select>
            </div>
            <Input
              label="Qiymati"
              type="number"
              required
              min="1"
              value={form.discountValue}
              onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Minimal buyurtma summasi"
              type="number"
              value={form.minOrderAmount}
              onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
            />
            <Input
              label="Amal qilish oxirgi sanasi"
              type="date"
              required
              value={form.endDate}
              onChange={(e) => setForm({ ...form, endDate: e.target.value })}
            />
          </div>

          <Button type="submit" variant="primary" size="md" isLoading={isSubmitting} className="w-full">
            Promo-kodni saqlash
          </Button>
        </form>
      </Modal>
    </div>
  );
};
