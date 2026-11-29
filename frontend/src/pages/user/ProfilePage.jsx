import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Save } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useToastStore } from '../../store/useToastStore';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export const ProfilePage = () => {
  const { user, updateProfile } = useAuthStore();
  const { addToast } = useToastStore();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    city: user?.address?.city || '',
    street: user?.address?.street || '',
    zipCode: user?.address?.zipCode || '',
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const res = await updateProfile({
        name: form.name,
        phone: form.phone,
        address: {
          city: form.city,
          street: form.street,
          zipCode: form.zipCode,
        },
      });
      addToast(res.message || 'Profil yangilandi', 'success');
    } catch (err) {
      addToast(err.message || 'Profilni saqlashda xatolik', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="pb-4 border-b border-ivory-300 dark:border-ink-800">
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-ink-950 dark:text-ivory-50">
          Shaxsiy profil
        </h1>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
          Hisobingiz ma’lumotlari va yetkazib berish manzilini boshqaring
        </p>
      </div>

      <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-ivory-200 dark:border-ink-800">
          <div className="w-16 h-16 rounded-full bg-burgundy-800 text-ivory-50 flex items-center justify-center font-bold font-serif text-2xl shadow">
            {user?.name ? user.name[0] : 'U'}
          </div>
          <div>
            <h3 className="font-serif font-bold text-lg text-ink-900 dark:text-ivory-100">
              {user?.name}
            </h3>
            <p className="text-xs text-ink-500 dark:text-ink-400">{user?.email}</p>
            <span className="inline-block mt-1 text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded bg-copper-100 dark:bg-copper-950 text-copper-700 dark:text-copper-300">
              Rol: {user?.role}
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Ism va familiya"
              required
              icon={User}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            <Input
              label="Telefon raqami"
              icon={Phone}
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+998 90 123 45 67"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input
              label="Shahar / Viloyat"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="Toshkent"
            />
            <div className="sm:col-span-2">
              <Input
                label="Ko‘cha, uy manzili"
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
                placeholder="Alisher Navoiy ko‘chasi, 24"
              />
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isLoading}
            icon={Save}
            className="mt-4"
          >
            O‘zgarishlarni saqlash
          </Button>
        </form>
      </div>
    </div>
  );
};
