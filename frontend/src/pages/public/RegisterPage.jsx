import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookOpen, User, Mail, Lock, Phone } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useToastStore } from '../../store/useToastStore';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuthStore();
  const { addToast } = useToastStore();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await register(form);
      addToast(res.message || 'Ro‘yxatdan muvaffaqiyatli o‘tdingiz!', 'success');
      navigate('/');
    } catch (err) {
      setError(err.message || 'Ro‘yxatdan o‘tishda xatolik yuz berdi');
      addToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-white dark:bg-ink-900 p-8 rounded-lg border border-ivory-300 dark:border-ink-800 shadow-xl">
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded bg-burgundy-800 text-ivory-50 flex items-center justify-center shadow">
              <BookOpen className="w-5 h-5 text-copper-300" />
            </div>
            <span className="font-serif font-extrabold text-2xl text-ink-950 dark:text-ivory-50">
              Ziyo<span className="text-copper-600 dark:text-copper-400">Kitob</span>
            </span>
          </Link>
          <h2 className="font-serif font-bold text-xl text-ink-900 dark:text-ivory-100">
            Ro‘yxatdan o‘tish
          </h2>
          <p className="text-xs text-ink-500 dark:text-ink-400">
            Kutubxonamiz a’zosiga aylaning va qulay xaridlardan bahramand bo‘ling
          </p>
        </div>

        {error && (
          <div className="p-3 text-xs rounded bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300 border border-red-200 dark:border-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4">
          <Input
            label="Ism va familiyangiz"
            required
            icon={User}
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Alisher Navoiy"
          />

          <Input
            label="Email manzil"
            type="email"
            required
            icon={Mail}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="kitobxon@ziyokitob.uz"
          />

          <Input
            label="Telefon raqamingiz"
            icon={Phone}
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            placeholder="+998 90 123 45 67"
          />

          <Input
            label="Parol (kamida 6 ta belgi)"
            type="password"
            required
            icon={Lock}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            placeholder="••••••••"
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isLoading}
            className="w-full mt-2"
          >
            Hisob yaratish
          </Button>
        </form>

        <div className="text-center pt-2 border-t border-ivory-200 dark:border-ink-800 text-xs text-ink-600 dark:text-ink-400">
          Allaqachon hisobingiz bormi?{' '}
          <Link
            to="/login"
            className="font-bold text-copper-700 dark:text-copper-400 hover:underline"
          >
            Kirish
          </Link>
        </div>
      </div>
    </div>
  );
};
