import React, { useState } from 'react';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { useToastStore } from '../../store/useToastStore';

export const ContactPage = () => {
  const { addToast } = useToastStore();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [isSending, setIsSending] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSending(true);
    setTimeout(() => {
      addToast('Murojaatingiz qabul qilindi. Tez orada siz bilan bog‘lanamiz!', 'success');
      setForm({ name: '', email: '', phone: '', message: '' });
      setIsSending(false);
    }, 600);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-xl mx-auto">
        <h1 className="font-serif font-black text-3xl text-ink-950 dark:text-ivory-50">
          Biz bilan bog‘laning
        </h1>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-2">
          Savol va takliflaringiz bo‘lsa, biz sizga yordam berishdan mamnunmiz.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Contact Info */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-md bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 space-y-4">
            <h3 className="font-serif font-bold text-lg text-ink-900 dark:text-ivory-100">
              Bog‘lanish ma’lumotlari
            </h3>

            <div className="space-y-3 text-xs text-ink-700 dark:text-ink-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-copper-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Manzil:</span>
                  <span>Toshkent shahri, Alisher Navoiy ko‘chasi, 24-uy</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-copper-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Telefon:</span>
                  <span>+998 71 200 45 45</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-copper-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Elektron pochta:</span>
                  <span>info@ziyokitob.uz</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-copper-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Ish tartibi:</span>
                  <span>Dushanba – Shanba: 09:00 dan 20:00 gacha</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white dark:bg-ink-900 p-8 rounded-md border border-ivory-300 dark:border-ink-800 shadow-sm">
          <h3 className="font-serif font-bold text-xl text-ink-900 dark:text-ivory-100 mb-6">
            Xabar yuborish
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Ismingiz"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Alisher Navoiy"
              />
              <Input
                label="Telefon raqamingiz"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+998 90 123 45 67"
              />
            </div>
            <Input
              label="Email manzilingiz"
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="alisher@example.uz"
            />
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-ink-200 mb-1.5">
                Xabaringiz
              </label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Taklif yoki savolingizni batafsil bayon eting..."
                className="w-full text-xs rounded-md border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 p-3 focus:outline-none focus:ring-1 focus:ring-copper-500"
              />
            </div>
            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSending}
              icon={Send}
            >
              Xabarni jo‘natish
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};
