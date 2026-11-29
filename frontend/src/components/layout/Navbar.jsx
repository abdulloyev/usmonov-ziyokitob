import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Search,
  ShoppingBag,
  Heart,
  User as UserIcon,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Calculator,
  Layers,
  ChevronDown,
} from 'lucide-react';
import { useAuthStore } from '../../store/useAuthStore';
import { useCartStore } from '../../store/useCartStore';
import { useWishlistStore } from '../../store/useWishlistStore';
import { ThemeToggle } from '../common/ThemeToggle';

export const Navbar = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuthStore();
  const { totalItems } = useCartStore();
  const { books: wishlistBooks } = useWishlistStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/catalog?search=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  const handleLogout = async () => {
    setUserDropdownOpen(false);
    await logout();
    navigate('/');
  };

  const isAdminOrCashier = user?.role === 'admin' || user?.role === 'cashier';

  return (
    <header className="sticky top-0 z-40 bg-ivory-50/95 dark:bg-ink-950/95 backdrop-blur-md border-b border-ivory-200 dark:border-ink-800 transition-colors">
      {/* Top Banner: subtle announcement */}
      <div className="bg-ink-900 text-ivory-100 text-[11px] py-1.5 px-4 text-center font-medium tracking-wide flex justify-center items-center gap-4">
        <span>✨ 200 000 so‘mdan yuqori xaridlarda butun O‘zbekiston bo‘ylab yetkazib berish BEPUL!</span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-10 h-10 rounded-md bg-burgundy-800 text-ivory-50 flex items-center justify-center shadow-md group-hover:bg-burgundy-900 transition">
              <BookOpen className="w-5 h-5 text-copper-300" />
            </div>
            <div>
              <span className="font-serif font-extrabold text-xl tracking-tight text-ink-900 dark:text-ivory-50">
                Ziyo<span className="text-copper-600 dark:text-copper-400">Kitob</span>
              </span>
              <span className="block text-[10px] tracking-wider uppercase text-ink-500 dark:text-ink-400 -mt-1 font-sans">
                Adabiyot Markazi
              </span>
            </div>
          </Link>

          {/* Search bar desktop */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex flex-1 max-w-md relative"
          >
            <input
              type="text"
              placeholder="Kitob nomi, muallif yoki ISBN orqali qidirish..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs rounded-full border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-900 dark:text-ivory-100 pl-4 pr-10 py-2.5 shadow-inner focus:outline-none focus:ring-1 focus:ring-copper-500"
            />
            <button
              type="submit"
              aria-label="Qidirish"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-400 hover:text-copper-600 transition"
            >
              <Search className="w-4 h-4" />
            </button>
          </form>

          {/* Navigation Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-ink-800 dark:text-ivory-200">
            <Link to="/catalog" className="hover:text-copper-600 transition">
              Katalog
            </Link>
            <Link to="/categories" className="hover:text-copper-600 transition">
              Kategoriyalar
            </Link>
            <Link to="/bestsellers" className="hover:text-copper-600 transition">
              Bestsellerlar
            </Link>
            <Link to="/discounts" className="hover:text-copper-600 transition text-burgundy-700 dark:text-burgundy-400">
              Chegirmalar
            </Link>
            <Link to="/about" className="hover:text-copper-600 transition">
              Biz haqimizda
            </Link>
          </nav>

          {/* Action Icons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <ThemeToggle />

            {/* Wishlist */}
            <Link
              to="/wishlist"
              aria-label="Sevimlilar"
              className="relative p-2 rounded-md text-ink-700 dark:text-ivory-200 hover:bg-ivory-200 dark:hover:bg-ink-800 transition"
            >
              <Heart className="w-5 h-5" />
              {wishlistBooks.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-burgundy-700 text-white text-[10px] font-bold flex items-center justify-center">
                  {wishlistBooks.length}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              aria-label="Savat"
              className="relative p-2 rounded-md text-ink-700 dark:text-ivory-200 hover:bg-ivory-200 dark:hover:bg-ink-800 transition"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-copper-600 text-white text-[10px] font-bold flex items-center justify-center">
                  {totalItems}
                </span>
              )}
            </Link>

            {/* User Menu or Login */}
            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center gap-2 p-1.5 rounded-md hover:bg-ivory-200 dark:hover:bg-ink-800 transition text-sm font-medium text-ink-900 dark:text-ivory-100"
                >
                  <div className="w-8 h-8 rounded-full bg-burgundy-800 text-ivory-100 flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                    {user?.name ? user.name[0] : 'U'}
                  </div>
                  <span className="hidden sm:inline-block max-w-[100px] truncate text-xs">
                    {user?.name?.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-ink-400" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 rounded-md shadow-xl bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 py-1.5 z-50 text-xs">
                    <div className="px-4 py-2 border-b border-ivory-200 dark:border-ink-800">
                      <p className="font-semibold text-ink-900 dark:text-ivory-100 truncate">
                        {user?.name}
                      </p>
                      <p className="text-ink-500 dark:text-ink-400 truncate">{user?.email}</p>
                      <span className="inline-block mt-1 text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-copper-100 dark:bg-copper-950 text-copper-700 dark:text-copper-300">
                        {user?.role}
                      </span>
                    </div>

                    {isAdminOrCashier && (
                      <>
                        <Link
                          to="/admin"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 hover:bg-ivory-100 dark:hover:bg-ink-800 text-burgundy-800 dark:text-burgundy-300 font-medium"
                        >
                          <LayoutDashboard className="w-4 h-4" />
                          <span>Admin Boshqaruvi</span>
                        </Link>
                        <Link
                          to="/admin/pos"
                          onClick={() => setUserDropdownOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 hover:bg-ivory-100 dark:hover:bg-ink-800 text-copper-700 dark:text-copper-400 font-medium"
                        >
                          <Calculator className="w-4 h-4" />
                          <span>Kassa (POS Tizimi)</span>
                        </Link>
                      </>
                    )}

                    <Link
                      to="/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 hover:bg-ivory-100 dark:hover:bg-ink-800"
                    >
                      <UserIcon className="w-4 h-4 text-ink-500" />
                      <span>Profilim</span>
                    </Link>

                    <Link
                      to="/orders"
                      onClick={() => setUserDropdownOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 hover:bg-ivory-100 dark:hover:bg-ink-800"
                    >
                      <Layers className="w-4 h-4 text-ink-500" />
                      <span>Buyurtmalarim</span>
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-left text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition border-t border-ivory-200 dark:border-ink-800 mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Chiqish</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="text-xs font-semibold px-3.5 py-2 rounded-md bg-burgundy-800 text-white hover:bg-burgundy-900 transition shadow-sm"
              >
                Kirish
              </Link>
            )}

            {/* Mobile menu toggle */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-md text-ink-700 dark:text-ivory-200 hover:bg-ivory-200 dark:hover:bg-ink-800"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-ivory-200 dark:border-ink-800 space-y-3">
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder="Kitob yoki muallif..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs rounded-md border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 py-2 pl-3 pr-8"
              />
              <button
                type="submit"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-400"
              >
                <Search className="w-4 h-4" />
              </button>
            </form>

            <div className="flex flex-col space-y-2 text-sm font-medium">
              <Link
                to="/catalog"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 px-2 rounded hover:bg-ivory-200 dark:hover:bg-ink-800"
              >
                Katalog
              </Link>
              <Link
                to="/categories"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 px-2 rounded hover:bg-ivory-200 dark:hover:bg-ink-800"
              >
                Kategoriyalar
              </Link>
              <Link
                to="/bestsellers"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 px-2 rounded hover:bg-ivory-200 dark:hover:bg-ink-800"
              >
                Eng ko‘p sotilganlar
              </Link>
              <Link
                to="/discounts"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 px-2 rounded hover:bg-ivory-200 dark:hover:bg-ink-800 text-burgundy-700 dark:text-burgundy-400"
              >
                Chegirmalar
              </Link>
              <Link
                to="/about"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 px-2 rounded hover:bg-ivory-200 dark:hover:bg-ink-800"
              >
                Biz haqimizda
              </Link>
              <Link
                to="/contact"
                onClick={() => setMobileMenuOpen(false)}
                className="py-1 px-2 rounded hover:bg-ivory-200 dark:hover:bg-ink-800"
              >
                Aloqa
              </Link>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
