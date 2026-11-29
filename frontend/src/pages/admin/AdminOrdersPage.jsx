import React, { useEffect, useState } from 'react';
import { Search, Eye, Filter } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { formatUZS, formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { useToastStore } from '../../store/useToastStore';

export const AdminOrdersPage = () => {
  const { addToast } = useToastStore();
  const [orders, setOrders] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState('barchasi');
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [viewingOrder, setViewingOrder] = useState(null);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const res = await orderService.getAllOrders({
        status: selectedStatus === 'barchasi' ? undefined : selectedStatus,
        search: search || undefined,
      });
      if (res.success) setOrders(res.data || []);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [selectedStatus, search]);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const res = await orderService.updateOrderStatus(orderId, newStatus);
      addToast(res.message, 'success');
      fetchOrders();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const statuses = [
    'barchasi',
    'Yangi',
    'Tasdiqlangan',
    'Tayyorlanmoqda',
    'Yetkazilmoqda',
    'Yakunlangan',
    'Bekor qilingan',
  ];

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-ivory-300 dark:border-ink-800">
        <h1 className="font-serif font-black text-2xl text-ink-950 dark:text-ivory-50">
          Buyurtmalar boshqaruvi
        </h1>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
          Barcha onlayn buyurtmalar va ularning holatlarini boshqarish
        </p>
      </div>

      {/* Filter Chips & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-1.5 overflow-x-auto w-full sm:w-auto">
          {statuses.map((st) => (
            <button
              key={st}
              onClick={() => setSelectedStatus(st)}
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition ${
                selectedStatus === st
                  ? 'bg-burgundy-800 text-white font-bold'
                  : 'bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-700 text-ink-700 dark:text-ink-300 hover:bg-ivory-200'
              }`}
            >
              {st === 'barchasi' ? 'Barcha buyurtmalar' : st}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Buyurtma № yoki mijoz..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs rounded-md border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 pl-9 pr-3 py-2 outline-none focus:ring-1 focus:ring-copper-500"
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-ivory-100 dark:bg-ink-950 text-ink-700 dark:text-ink-300 uppercase tracking-wider font-semibold border-b border-ivory-200 dark:border-ink-800">
              <tr>
                <th className="py-3 px-4">Buyurtma №</th>
                <th className="py-3 px-4">Sana</th>
                <th className="py-3 px-4">Mijoz & Tel</th>
                <th className="py-3 px-4">Manzil</th>
                <th className="py-3 px-4">Summa</th>
                <th className="py-3 px-4">Holatni o‘zgartirish</th>
                <th className="py-3 px-4 text-right">Tafsilot</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200 dark:divide-ink-800">
              {orders.map((ord) => (
                <tr key={ord._id} className="hover:bg-ivory-50 dark:hover:bg-ink-800/40">
                  <td className="py-3 px-4 font-mono font-bold text-copper-700 dark:text-copper-400">
                    {ord.orderNumber}
                  </td>
                  <td className="py-3 px-4 text-ink-500">{formatDate(ord.createdAt)}</td>
                  <td className="py-3 px-4">
                    <div className="font-bold">{ord.shippingAddress?.fullName}</div>
                    <div className="text-ink-400">{ord.shippingAddress?.phone}</div>
                  </td>
                  <td className="py-3 px-4 max-w-[160px] truncate">
                    {ord.shippingAddress?.city}, {ord.shippingAddress?.address}
                  </td>
                  <td className="py-3 px-4 font-bold">{formatUZS(ord.totalAmount)}</td>
                  <td className="py-3 px-4">
                    <select
                      value={ord.status}
                      onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                      className="text-xs font-semibold rounded border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 py-1 px-2 focus:ring-1 focus:ring-copper-500 outline-none"
                    >
                      <option value="Yangi">Yangi</option>
                      <option value="Tasdiqlangan">Tasdiqlangan</option>
                      <option value="Tayyorlanmoqda">Tayyorlanmoqda</option>
                      <option value="Yetkazilmoqda">Yetkazilmoqda</option>
                      <option value="Yakunlangan">Yakunlangan</option>
                      <option value="Bekor qilingan">Bekor qilingan</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Button
                      onClick={() => setViewingOrder(ord)}
                      variant="outline"
                      size="sm"
                      icon={Eye}
                    >
                      Ko‘rish
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Details Modal */}
      <Modal
        isOpen={!!viewingOrder}
        onClose={() => setViewingOrder(null)}
        title={`Buyurtma tafsiloti — ${viewingOrder?.orderNumber}`}
        maxWidth="max-w-2xl"
      >
        {viewingOrder && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-4 p-3 rounded bg-ivory-100 dark:bg-ink-950">
              <div>
                <span className="text-ink-500 block">Qabul qiluvchi:</span>
                <span className="font-bold">{viewingOrder.shippingAddress?.fullName}</span>
                <span className="block text-ink-500">{viewingOrder.shippingAddress?.phone}</span>
              </div>
              <div>
                <span className="text-ink-500 block">Manzil:</span>
                <span className="font-bold">
                  {viewingOrder.shippingAddress?.city}, {viewingOrder.shippingAddress?.address}
                </span>
                <span className="block text-ink-500">To‘lov: {viewingOrder.paymentMethod}</span>
              </div>
            </div>

            <div className="border border-ivory-200 dark:border-ink-800 rounded divide-y divide-ivory-200 dark:divide-ink-800">
              {viewingOrder.items?.map((item, idx) => (
                <div key={idx} className="p-3 flex justify-between items-center">
                  <div>
                    <h5 className="font-bold">{item.title}</h5>
                    <span className="text-ink-400">Muallif: {item.author}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold">
                      {item.quantity} x {formatUZS(item.price)}
                    </span>
                    <span className="block text-copper-600 font-semibold">
                      {formatUZS(item.subtotal)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 flex justify-between font-bold text-sm">
              <span>Umumiy summa:</span>
              <span className="text-burgundy-800 dark:text-burgundy-400">
                {formatUZS(viewingOrder.totalAmount)}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
