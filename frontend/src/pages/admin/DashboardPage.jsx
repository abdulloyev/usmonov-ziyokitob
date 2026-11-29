import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  DollarSign,
  ShoppingBag,
  BookOpen,
  Users,
  AlertTriangle,
  ArrowRight,
  Calculator,
  Receipt,
  Layers,
} from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatUZS, formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';

export const DashboardPage = () => {
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    adminService
      .getDashboardStats()
      .then((res) => {
        if (res.success && res.stats) setStats(res.stats);
      })
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return <div className="text-center py-20 text-xs text-ink-500">Statistika yuklanmoqda...</div>;
  }

  const revenue = stats?.revenue || { daily: 0, weekly: 0, monthly: 0 };
  const counts = stats?.counts || { totalBooks: 0, totalUsers: 0, totalOrders: 0, lowStockCount: 0 };
  const lowStockBooks = stats?.lowStockBooks || [];
  const topBooks = stats?.topBooks || [];
  const recentOrders = stats?.recentOrders || [];
  const recentSales = stats?.recentSales || [];

  return (
    <div className="space-y-8">
      {/* Top Welcome & Low stock notice */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif font-black text-2xl sm:text-3xl text-ink-950 dark:text-ivory-50">
            Admin Boshqaruv Paneli
          </h1>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
            Do‘kon va kutubxonaning barcha moliyaviy va ombor ko‘rsatkichlari
          </p>
        </div>

        <Link
          to="/admin/pos"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-copper-600 hover:bg-copper-700 text-white font-bold text-xs shadow transition"
        >
          <Calculator className="w-4 h-4" />
          <span>Kassa (POS) Sotuv</span>
        </Link>
      </div>

      {/* Low stock warning banner */}
      {lowStockBooks.length > 0 && (
        <div className="p-4 rounded-lg bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
            <div className="text-xs">
              <span className="font-bold">Diqqat!</span> Omborda {lowStockBooks.length} ta kitob kam qolgan: {lowStockBooks.map((b) => `${b.title} (${b.stock} ta)`).join(', ')}
            </div>
          </div>
          <Link
            to="/admin/inventory?lowStockOnly=true"
            className="text-xs font-bold text-amber-700 dark:text-amber-300 hover:underline shrink-0 ml-4"
          >
            Omborga o‘tish →
          </Link>
        </div>
      )}

      {/* Revenue KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Daily Revenue */}
        <div className="p-5 rounded-lg bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 shadow-sm space-y-1">
          <span className="text-[11px] uppercase font-bold text-ink-500 tracking-wider">
            Bugungi daromad
          </span>
          <div className="font-serif font-black text-xl text-emerald-600 dark:text-emerald-400">
            {formatUZS(revenue.daily)}
          </div>
          <p className="text-[10px] text-ink-400">Onlayn buyurtmalar + Kassa savdosi</p>
        </div>

        {/* Weekly Revenue */}
        <div className="p-5 rounded-lg bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 shadow-sm space-y-1">
          <span className="text-[11px] uppercase font-bold text-ink-500 tracking-wider">
            Haftalik daromad
          </span>
          <div className="font-serif font-black text-xl text-copper-600 dark:text-copper-400">
            {formatUZS(revenue.weekly)}
          </div>
          <p className="text-[10px] text-ink-400">Oxirgi 7 kunlik savdo hajmi</p>
        </div>

        {/* Monthly Revenue */}
        <div className="p-5 rounded-lg bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 shadow-sm space-y-1">
          <span className="text-[11px] uppercase font-bold text-ink-500 tracking-wider">
            Oylik daromad
          </span>
          <div className="font-serif font-black text-xl text-burgundy-800 dark:text-burgundy-400">
            {formatUZS(revenue.monthly)}
          </div>
          <p className="text-[10px] text-ink-400">Joriy oy boshidan buyon</p>
        </div>

        {/* Total Orders & Books Count */}
        <div className="p-5 rounded-lg bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 shadow-sm space-y-1">
          <span className="text-[11px] uppercase font-bold text-ink-500 tracking-wider">
            Faol kitoblar soni
          </span>
          <div className="font-serif font-black text-xl text-ink-900 dark:text-ivory-100">
            {counts.totalBooks} ta
          </div>
          <p className="text-[10px] text-ink-400">{counts.totalUsers} ta ro‘yxatdan o‘tgan kitobxon</p>
        </div>
      </div>

      {/* Category Sales Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Category Distribution */}
        <div className="lg:col-span-7 bg-white dark:bg-ink-900 p-6 rounded-lg border border-ivory-300 dark:border-ink-800 shadow-sm space-y-4">
          <h3 className="font-serif font-bold text-base text-ink-900 dark:text-ivory-100">
            Kategoriyalar bo‘yicha taqsimot
          </h3>
          <div className="space-y-3">
            {stats?.categoryDistribution?.map((cat, i) => (
              <div key={i} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-ink-800 dark:text-ivory-200">{cat.name}</span>
                  <span className="text-ink-500">{cat.count} ta kitob</span>
                </div>
                <div className="w-full h-2 rounded-full bg-ivory-200 dark:bg-ink-800 overflow-hidden">
                  <div
                    className="h-full bg-copper-600 rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (cat.count / (counts.totalBooks || 1)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Top Selling Books */}
        <div className="lg:col-span-5 bg-white dark:bg-ink-900 p-6 rounded-lg border border-ivory-300 dark:border-ink-800 shadow-sm space-y-4">
          <h3 className="font-serif font-bold text-base text-ink-900 dark:text-ivory-100">
            Eng ko‘p sotilgan asarlar
          </h3>
          <div className="space-y-3">
            {topBooks.map((b) => (
              <div key={b._id} className="flex items-center gap-3">
                <img
                  src={b.coverImage}
                  alt={b.title}
                  className="w-10 h-14 object-cover rounded shadow-sm border border-ivory-300 dark:border-ink-700 shrink-0"
                />
                <div className="flex-1 min-w-0 text-xs">
                  <h5 className="font-bold truncate text-ink-900 dark:text-ivory-100">{b.title}</h5>
                  <p className="text-ink-500 truncate">{b.author}</p>
                  <span className="text-copper-700 dark:text-copper-400 font-semibold">
                    {formatUZS(b.price)}
                  </span>
                </div>
                <Badge variant={b.stock > 5 ? 'success' : 'danger'}>
                  {b.stock} ta qoldi
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Orders & Recent POS Sales Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Recent Orders */}
        <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-ivory-200 dark:border-ink-800 flex justify-between items-center">
            <h4 className="font-serif font-bold text-sm">So‘nggi onlayn buyurtmalar</h4>
            <Link to="/admin/orders" className="text-xs text-copper-600 hover:underline">
              Barchasi →
            </Link>
          </div>
          <div className="divide-y divide-ivory-200 dark:divide-ink-800 text-xs">
            {recentOrders.map((ord) => (
              <div key={ord._id} className="p-3.5 flex justify-between items-center">
                <div>
                  <span className="font-mono font-bold">{ord.orderNumber}</span>
                  <p className="text-ink-500">{ord.shippingAddress?.fullName}</p>
                </div>
                <div className="text-right">
                  <span className="font-bold">{formatUZS(ord.totalAmount)}</span>
                  <div className="mt-0.5"><Badge>{ord.status}</Badge></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent POS Sales */}
        <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 overflow-hidden shadow-sm">
          <div className="p-4 border-b border-ivory-200 dark:border-ink-800 flex justify-between items-center">
            <h4 className="font-serif font-bold text-sm">So‘nggi kassa (POS) savdolari</h4>
            <Link to="/admin/sales" className="text-xs text-copper-600 hover:underline">
              Barchasi →
            </Link>
          </div>
          <div className="divide-y divide-ivory-200 dark:divide-ink-800 text-xs">
            {recentSales.map((s) => (
              <div key={s._id} className="p-3.5 flex justify-between items-center">
                <div>
                  <span className="font-mono font-bold text-copper-700 dark:text-copper-400">
                    {s.saleNumber}
                  </span>
                  <p className="text-ink-500">{s.customerName} ({s.paymentMethod})</p>
                </div>
                <div className="text-right">
                  <span className="font-bold">{formatUZS(s.totalAmount)}</span>
                  <div className="mt-0.5"><Badge variant="success">Yakunlangan</Badge></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
