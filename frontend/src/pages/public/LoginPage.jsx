import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, Mail, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useToastStore } from '../../store/useToastStore';
import { Input } from '../../components/common/Input';
import { Button } from '../../components/common/Button';

export const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuthStore();
  const { addToast } = useToastStore();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const from = location.state?.from?.pathname || '/';

  const handleLogin = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const res = await login({ email, password });
      addToast(res.message || 'Xush kelibsiz!', 'success');
      if (res.user?.role === 'admin' || res.user?.role === 'cashier') {
        navigate('/admin');
      } else {
        navigate(from, { replace: true });
      }
    } catch (err) {
      setError(err.message || 'Kirishda xatolik yuz berdi');
      addToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  // Quick fill demo credentials
  const fillCredentials = (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-6 bg-white dark:bg-ink-900 p-8 rounded-lg border border-ivory-300 dark:border-ink-800 shadow-xl">
        {/* Header */}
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
            Tizimga kirish
          </h2>
          <p className="text-xs text-ink-500 dark:text-ink-400">
            Shaxsiy kabinetingizga kirish uchun ma’lumotlaringizni kiriting
          </p>
        </div>

        {/* Demo Fast Login Pills */}
        <div className="p-3 rounded-md bg-ivory-100 dark:bg-ink-950 border border-ivory-300 dark:border-ink-800 text-xs space-y-2">
          <div className="flex items-center gap-1.5 font-bold text-copper-700 dark:text-copper-400">
            <ShieldCheck className="w-4 h-4" />
            <span>Test uchun tezkor loginlar:</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => fillCredentials('admin@ziyokitob.uz', 'admin12345')}
              className="px-2 py-1 bg-burgundy-800 text-white rounded text-[11px] font-medium hover:bg-burgundy-900 transition"
            >
              👑 Bosh Admin
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('kassir@ziyokitob.uz', 'user12345')}
              className="px-2 py-1 bg-copper-600 text-white rounded text-[11px] font-medium hover:bg-copper-700 transition"
            >
              🏷 Kassir (POS)
            </button>
            <button
              type="button"
              onClick={() => fillCredentials('javohir@gmail.com', 'user12345')}
              className="px-2 py-1 bg-ink-700 text-white rounded text-[11px] font-medium hover:bg-ink-800 transition"
            >
              👤 Test Foydalanuvchi
            </button>
          </div>
        </div>

        {error && (
          <div className="p-3 text-xs rounded bg-red-50 dark:bg-red-950/40 text-red-600 dark:text-red-300 border border-red-200 dark:border-red-800">
            {error}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <Input
            label="Email manzil"
            type="email"
            required
            icon={Mail}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@ziyokitob.uz"
          />

          <Input
            label="Parol"
            type="password"
            required
            icon={Lock}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          <Button
            type="submit"
            variant="primary"
            size="md"
            isLoading={isLoading}
            className="w-full mt-2"
          >
            Tizimga kirish
          </Button>
        </form>

        {/* Footer link to register */}
        <div className="text-center pt-2 border-t border-ivory-200 dark:border-ink-800 text-xs text-ink-600 dark:text-ink-400">
          Hisobingiz yo‘qmi?{' '}
          <Link
            to="/register"
            className="font-bold text-copper-700 dark:text-copper-400 hover:underline"
          >
            Ro‘yxatdan o‘tish
          </Link>
        </div>
      </div>
    </div>
  );
};
