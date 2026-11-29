import React, { useEffect, useState } from 'react';
import { Settings, Save, Store } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useToastStore } from '../../store/useToastStore';

export const AdminSettingsPage = () => {
  const { addToast } = useToastStore();
  const [form, setForm] = useState({
    storeName: 'ZiyoKitob Adabiyot Markazi',
    storeTagline: 'Ma’rifat va tafakkur maskani',
    phone: '+998 71 200 45 45',
    email: 'info@ziyokitob.uz',
    address: 'Toshkent shahri, Alisher Navoiy ko‘chasi, 24-uy',
    taxNumber: '309876543',
    shippingCost: 20000,
    freeShippingThreshold: 200000,
    receiptFooterMessage: 'Xaridingiz uchun rahmat! Mutolaa zavqini ulashing.',
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    adminService.getStoreSettings().then((res) => {
      if (res.success && res.data) setForm(res.data);
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await adminService.updateStoreSettings({
        ...form,
        shippingCost: Number(form.shippingCost),
        freeShippingThreshold: Number(form.freeShippingThreshold),
      });
      addToast(res.message, 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="pb-4 border-b border-ivory-300 dark:border-ink-800">
        <h1 className="font-serif font-black text-2xl text-ink-950 dark:text-ivory-50">
          Do‘kon va Chek sozlamalari
        </h1>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
          Kassa cheki rekvizitlari, yetkazib berish narxlari va do‘kon ma’lumotlari
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-ink-900 p-6 sm:p-8 rounded-lg border border-ivory-300 dark:border-ink-800 shadow-sm space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Do‘kon nomi (Chekda chop etiladi)"
            required
            value={form.storeName}
            onChange={(e) => setForm({ ...form, storeName: e.target.value })}
          />
          <Input
            label="Shior (Tagline)"
            value={form.storeTagline}
            onChange={(e) => setForm({ ...form, storeTagline: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Telefon raqami"
            required
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            label="Elektron pochta"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <Input
            label="Soliq to‘lovchi INN raqami"
            value={form.taxNumber}
            onChange={(e) => setForm({ ...form, taxNumber: e.target.value })}
          />
        </div>

        <Input
          label="Do‘konning to‘liq manzili"
          required
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded bg-ivory-100 dark:bg-ink-950 border border-ivory-300 dark:border-ink-800">
          <Input
            label="Yetkazib berish narxi (so‘m)"
            type="number"
            min="0"
            value={form.shippingCost}
            onChange={(e) => setForm({ ...form, shippingCost: e.target.value })}
          />
          <Input
            label="Bepul yetkazib berish chegarasi (so‘m)"
            type="number"
            min="0"
            value={form.freeShippingThreshold}
            onChange={(e) => setForm({ ...form, freeShippingThreshold: e.target.value })}
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase text-ink-700 dark:text-ink-200 mb-1.5">
            Chek ostidagi minnatdorchilik yozuvi
          </label>
          <textarea
            rows={2}
            value={form.receiptFooterMessage}
            onChange={(e) => setForm({ ...form, receiptFooterMessage: e.target.value })}
            className="w-full text-xs rounded border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 p-2.5 outline-none focus:ring-1 focus:ring-copper-500"
          />
        </div>

        <Button type="submit" variant="primary" size="md" isLoading={isLoading} icon={Save}>
          Sozlamalarni saqlash
        </Button>
      </form>
    </div>
  );
};
