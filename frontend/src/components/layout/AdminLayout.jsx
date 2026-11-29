import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  PlusCircle,
  Tag,
  ShoppingBag,
  Calculator,
  Receipt,
  Warehouse,
  Users,
  Ticket,
  BarChart3,
  Settings,
  ArrowLeft,
  LogOut,
  Menu,
  X,
  History,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { ThemeToggle } from '../common/ThemeToggle';
import { ToastContainer } from '../common/ToastContainer';

export const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/admin', icon: LayoutDashboard, exact: true },
    { name: 'Kassa (POS)', path: '/admin/pos', icon: Calculator, badge: 'Tezkor' },
    { name: 'Kitoblar', path: '/admin/books', icon: BookOpen },
    { name: 'Yangi kitob', path: '/admin/books/new', icon: PlusCircle },
    { name: 'Kategoriyalar', path: '/admin/categories', icon: Tag },
    { name: 'Buyurtmalar', path: '/admin/orders', icon: ShoppingBag },
    { name: 'Sotuvlar tarixi', path: '/admin/sales', icon: History },
    { name: 'Barcha cheklar', path: '/admin/receipts', icon: Receipt },
    { name: 'Ombor & Qoldiq', path: '/admin/inventory', icon: Warehouse },
    { name: 'Mijozlar', path: '/admin/customers', icon: Users },
    { name: 'Promo-kodlar', path: '/admin/coupons', icon: Ticket },
    { name: 'Hisobotlar', path: '/admin/reports', icon: BarChart3 },
    { name: 'Sozlamalar', path: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-ivory-100 dark:bg-ink-950 flex flex-col md:flex-row transition-colors">
      {/* Mobile Top Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-ink-900 text-ivory-100 border-b border-ink-800">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-1 rounded text-ivory-200 hover:text-white"
          >
            {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
          <span className="font-serif font-bold text-lg text-copper-400">ZiyoKitob Admin</span>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
        </div>
      </div>

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-ink-900 text-ivory-200 p-4 flex flex-col justify-between transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static ${
          sidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0'
        }`}
      >
        <div>
          {/* Logo & Store link */}
          <div className="pb-4 mb-4 border-b border-ink-800">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded bg-burgundy-800 text-copper-300 flex items-center justify-center">
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <span className="font-serif font-bold text-base text-ivory-50 block leading-tight">
                  Ziyo<span className="text-copper-400">Admin</span>
                </span>
                <span className="text-[10px] text-ink-400 uppercase tracking-widest block font-sans">
                  Boshqaruv Paneli
                </span>
              </div>
            </Link>
          </div>

          {/* Nav Items */}
          <nav className="space-y-1 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.exact}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2 rounded-md text-xs font-medium transition ${
                      isActive
                        ? 'bg-burgundy-800 text-white shadow-sm'
                        : 'text-ink-300 hover:bg-ink-800 hover:text-ivory-100'
                    }`
                  }
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4 text-copper-400 shrink-0" />
                    <span>{item.name}</span>
                  </div>
                  {item.badge && (
                    <span className="bg-copper-600/80 text-white text-[9px] font-bold px-1.5 py-0.5 rounded">
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Footer of Sidebar */}
        <div className="pt-4 border-t border-ink-800 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs text-ink-400 hover:text-ivory-100 transition px-2 py-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Do‘konga qaytish</span>
          </Link>

          <div className="flex items-center justify-between px-2 pt-2 border-t border-ink-800/60">
            <div className="truncate max-w-[130px]">
              <p className="text-xs font-semibold text-ivory-100 truncate">{user?.name}</p>
              <p className="text-[10px] text-ink-400 truncate">{user?.role}</p>
            </div>
            <button
              onClick={handleLogout}
              title="Chiqish"
              className="p-1.5 rounded text-ink-400 hover:text-red-400 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="hidden md:flex items-center justify-between px-8 py-3.5 bg-white dark:bg-ink-900 border-b border-ivory-200 dark:border-ink-800">
          <div className="text-xs text-ink-500 dark:text-ink-400">
            Bugungi sana: <span className="font-semibold text-ink-800 dark:text-ivory-200">{new Date().toLocaleDateString('uz-UZ', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
          </div>
          <div className="flex items-center gap-4">
            <Link
              to="/admin/pos"
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md bg-copper-600 text-white hover:bg-copper-700 transition shadow-sm"
            >
              <Calculator className="w-3.5 h-3.5" />
              <span>Tezkor Kassa</span>
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8 flex-1">
          <Outlet />
        </main>
      </div>

      <ToastContainer />
    </div>
  );
};
