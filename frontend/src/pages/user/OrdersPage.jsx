import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Layers, ChevronRight, Receipt, AlertCircle } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { formatUZS, formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { EmptyState } from '../../components/common/EmptyState';

export const OrdersPage = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    orderService
      .getMyOrders()
      .then((res) => {
        if (res.success) setOrders(res.data || []);
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="pb-4 border-b border-ivory-300 dark:border-ink-800">
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-ink-950 dark:text-ivory-50">
          Mening buyurtmalarim
        </h1>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
          Barcha amalga oshirilgan xaridlar va ularning yetkazib berilish holati
        </p>
      </div>

      {!isLoading && orders.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="Buyurtmalar mavjud emas"
          description="Siz hali hech qanday xarid amalga oshirmadingiz."
          actionLabel="Xarid qilishni boshlash"
          onAction={() => navigate('/catalog')}
        />
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order._id}
              className="p-5 rounded-lg border border-ivory-300 dark:border-ink-800 bg-white dark:bg-ink-900 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-sm text-copper-700 dark:text-copper-400">
                    {order.orderNumber}
                  </span>
                  <Badge>{order.status}</Badge>
                </div>

                <div className="text-xs text-ink-500 dark:text-ink-400">
                  Buyurtma sanasi: {formatDate(order.createdAt)}
                </div>

                {/* Items preview */}
                <div className="text-xs text-ink-800 dark:text-ivory-200">
                  {order.items?.map((item) => `${item.title} (x${item.quantity})`).join(', ')}
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4 border-t sm:border-t-0 pt-3 sm:pt-0 border-ivory-200 dark:border-ink-800">
                <div className="text-left sm:text-right">
                  <span className="text-[11px] text-ink-400 block">Jami summa:</span>
                  <span className="font-serif font-bold text-base text-ink-900 dark:text-ivory-100">
                    {formatUZS(order.totalAmount)}
                  </span>
                </div>

                <Link to={`/orders/${order._id}`}>
                  <Button variant="outline" size="sm" icon={ChevronRight}>
                    Tafsilotlar
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
