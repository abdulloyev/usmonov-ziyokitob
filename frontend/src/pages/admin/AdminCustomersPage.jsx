import React, { useEffect, useState } from 'react';
import { Search, UserCheck, UserX } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { formatDate } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { useToastStore } from '../../store/useToastStore';

export const AdminCustomersPage = () => {
  const { addToast } = useToastStore();
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchCustomers = async () => {
    try {
      setIsLoading(true);
      const res = await adminService.getCustomers({ search: search || undefined });
      if (res.success) setCustomers(res.data || []);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, [search]);

  const handleToggleStatus = async (id) => {
    try {
      const res = await adminService.toggleUserStatus(id);
      addToast(res.message, 'success');
      fetchCustomers();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-ivory-300 dark:border-ink-800">
        <h1 className="font-serif font-black text-2xl text-ink-950 dark:text-ivory-50">
          Mijozlar & Kassirlar ro‘yxati
        </h1>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
          Ro‘yxatdan o‘tgan foydalanuvchilar hisobini faollashtirish yoki bloklash
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Ism, email yoki telefon..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full text-xs rounded-md border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 pl-9 pr-3 py-2 outline-none focus:ring-1 focus:ring-copper-500"
        />
      </div>

      <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-ivory-100 dark:bg-ink-950 text-ink-700 dark:text-ink-300 uppercase tracking-wider font-semibold border-b border-ivory-200 dark:border-ink-800">
              <tr>
                <th className="py-3 px-4">Foydalanuvchi</th>
                <th className="py-3 px-4">Email</th>
                <th className="py-3 px-4">Telefon</th>
                <th className="py-3 px-4">Roli</th>
                <th className="py-3 px-4">A’zo bo‘lgan sana</th>
                <th className="py-3 px-4">Holat</th>
                <th className="py-3 px-4 text-right">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200 dark:divide-ink-800">
              {customers.map((c) => (
                <tr key={c._id} className="hover:bg-ivory-50 dark:hover:bg-ink-800/40">
                  <td className="py-3 px-4 font-bold">{c.name}</td>
                  <td className="py-3 px-4 text-ink-500">{c.email}</td>
                  <td className="py-3 px-4">{c.phone || '—'}</td>
                  <td className="py-3 px-4 uppercase font-bold text-[10px] text-copper-600">
                    {c.role}
                  </td>
                  <td className="py-3 px-4 text-ink-400">{formatDate(c.createdAt, false)}</td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        c.isActive
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {c.isActive ? 'Faol' : 'Bloklangan'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button
                      onClick={() => handleToggleStatus(c._id)}
                      variant={c.isActive ? 'danger' : 'outline'}
                      size="sm"
                      icon={c.isActive ? UserX : UserCheck}
                    >
                      {c.isActive ? 'Bloklash' : 'Faollashtirish'}
                    </Button>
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
