import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Search, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import { bookService } from '../../services/bookService';
import { formatUZS } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { useToastStore } from '../../store/useToastStore';

export const AdminBooksPage = () => {
  const { addToast } = useToastStore();
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchBooks = async () => {
    try {
      setIsLoading(true);
      const res = await bookService.getBooks({ search: search || undefined, limit: 50 });
      if (res.success) setBooks(res.data || []);
    } catch (err) {
      addToast(err.message || 'Kitoblarni yuklashda xatolik', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, [search]);

  const handleToggleStatus = async (id) => {
    try {
      const res = await bookService.toggleBookStatus(id);
      addToast(res.message, 'success');
      fetchBooks();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Haqiqatan ham "${title}" kitobini o‘chirmoqchimisiz?`)) return;

    try {
      const res = await bookService.deleteBook(id);
      addToast(res.message, 'success');
      fetchBooks();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-ivory-300 dark:border-ink-800 gap-4">
        <div>
          <h1 className="font-serif font-black text-2xl text-ink-950 dark:text-ivory-50">
            Kitoblar boshqaruvi
          </h1>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
            Jami {books.length} ta kitob ro‘yxati va holati
          </p>
        </div>

        <Link to="/admin/books/new">
          <Button variant="primary" size="sm" icon={PlusCircle}>
            Yangi kitob qo‘shish
          </Button>
        </Link>
      </div>

      {/* Search Bar */}
      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Kitob nomi, muallif yoki ISBN..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-xs rounded-md border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 pl-9 pr-3 py-2 outline-none focus:ring-1 focus:ring-copper-500"
        />
      </div>

      {/* Books Table */}
      <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-ivory-100 dark:bg-ink-950 text-ink-700 dark:text-ink-300 uppercase tracking-wider font-semibold border-b border-ivory-200 dark:border-ink-800">
              <tr>
                <th className="py-3 px-4">Muqova</th>
                <th className="py-3 px-4">Nomi & Muallif</th>
                <th className="py-3 px-4">Kategoriya</th>
                <th className="py-3 px-4">ISBN</th>
                <th className="py-3 px-4">Narxi</th>
                <th className="py-3 px-4">Zaxira</th>
                <th className="py-3 px-4">Holat</th>
                <th className="py-3 px-4 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200 dark:divide-ink-800">
              {books.map((b) => (
                <tr key={b._id} className="hover:bg-ivory-50 dark:hover:bg-ink-800/40">
                  <td className="py-2.5 px-4">
                    <img
                      src={b.coverImage}
                      alt={b.title}
                      className="w-9 h-12 object-cover rounded shadow-sm border border-ivory-300 dark:border-ink-700"
                    />
                  </td>
                  <td className="py-2.5 px-4 max-w-[200px]">
                    <div className="font-bold text-ink-900 dark:text-ivory-100 truncate">
                      {b.title}
                    </div>
                    <div className="text-[11px] text-ink-500 truncate">{b.author}</div>
                  </td>
                  <td className="py-2.5 px-4">{b.category?.name || '—'}</td>
                  <td className="py-2.5 px-4 font-mono text-[11px]">{b.isbn}</td>
                  <td className="py-2.5 px-4 font-bold">{formatUZS(b.price)}</td>
                  <td className="py-2.5 px-4">
                    <Badge variant={b.stock > 5 ? 'success' : b.stock > 0 ? 'warning' : 'danger'}>
                      {b.stock} ta
                    </Badge>
                  </td>
                  <td className="py-2.5 px-4">
                    <button
                      onClick={() => handleToggleStatus(b._id)}
                      className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded cursor-pointer ${
                        b.isActive
                          ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          : 'bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                      }`}
                    >
                      {b.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{b.isActive ? 'Faol' : 'To‘xtatilgan'}</span>
                    </button>
                  </td>
                  <td className="py-2.5 px-4 text-right space-x-2">
                    <Link
                      to={`/admin/books/edit/${b._id}`}
                      className="inline-block p-1.5 rounded text-copper-600 hover:bg-copper-50 dark:hover:bg-ink-800 transition"
                      title="Tahrirlash"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Link>
                    <button
                      onClick={() => handleDelete(b._id, b.title)}
                      className="p-1.5 rounded text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition"
                      title="O‘chirish"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
