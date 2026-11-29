import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Receipt, Printer, XCircle, CheckCircle2, Clock, Truck } from 'lucide-react';
import { orderService } from '../../services/orderService';
import { formatUZS, formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { ReceiptView } from '../../components/receipt/ReceiptView';
import { useToastStore } from '../../store/useToastStore';

export const OrderDetailPage = () => {
  const { id } = useParams();
  const { addToast } = useToastStore();
  const [order, setOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showReceipt, setShowReceipt] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);

  const fetchOrder = async () => {
    try {
      setIsLoading(true);
      const res = await orderService.getOrderById(id);
      if (res.success) setOrder(res.data);
    } catch (err) {
      addToast(err.message || 'Buyurtma topilmadi', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrder();
  }, [id]);

  const handleCancelOrder = async () => {
    if (!window.confirm('Haqiqatan ham ushbu buyurtmani bekor qilmoqchimisiz?')) return;

    try {
      setIsCancelling(true);
      const res = await orderService.cancelOrder(id);
      if (res.success) {
        addToast(res.message, 'success');
        fetchOrder();
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsCancelling(false);
    }
  };

  if (isLoading) {
    return <div className="text-center py-20 text-xs text-ink-500">Buyurtma yuklanmoqda...</div>;
  }

  if (!order) {
    return (
      <div className="text-center py-20 space-y-4">
        <h2 className="font-serif font-bold text-2xl">Buyurtma topilmadi</h2>
        <Link to="/orders">
          <Button variant="primary">Buyurtmalar ro‘yxatiga qaytish</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-ivory-300 dark:border-ink-800 gap-4">
        <div>
          <Link
            to="/orders"
            className="inline-flex items-center gap-1 text-xs text-copper-700 dark:text-copper-400 hover:underline mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Buyurtmalarimga qaytish</span>
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="font-serif font-black text-2xl text-ink-950 dark:text-ivory-50">
              Buyurtma № {order.orderNumber}
            </h1>
            <Badge>{order.status}</Badge>
          </div>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
            Qabul qilingan sana: {formatDate(order.createdAt)}
          </p>
        </div>

        <div className="flex items-center gap-2">
          {order.receiptId && (
            <Button
              onClick={() => setShowReceipt(!showReceipt)}
              variant="outline"
              size="sm"
              icon={Receipt}
            >
              {showReceipt ? 'Tafsilotlarga qaytish' : 'Elektron chek'}
            </Button>
          )}

          {order.status === 'Yangi' && (
            <Button
              onClick={handleCancelOrder}
              disabled={isCancelling}
              variant="danger"
              size="sm"
              icon={XCircle}
            >
              Bekor qilish
            </Button>
          )}
        </div>
      </div>

      {/* Conditional: Receipt view OR Details */}
      {showReceipt && order.receiptId ? (
        <div className="space-y-4">
          <ReceiptView receipt={order.receiptId} />
        </div>
      ) : (
        <div className="space-y-6">
          {/* Status Tracker Bar */}
          <div className="p-6 rounded-lg bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 shadow-sm">
            <h3 className="font-serif font-bold text-sm text-ink-900 dark:text-ivory-100 mb-4">
              Buyurtma holati
            </h3>
            <div className="flex items-center justify-between text-xs font-semibold text-center overflow-x-auto pb-2">
              {['Yangi', 'Tasdiqlangan', 'Tayyorlanmoqda', 'Yetkazilmoqda', 'Yakunlangan'].map(
                (step, idx) => {
                  const isCurrent = order.status === step;
                  const isDone =
                    order.status === 'Yakunlangan' ||
                    (['Tasdiqlangan', 'Tayyorlanmoqda', 'Yetkazilmoqda', 'Yakunlangan'].includes(
                      order.status
                    ) &&
                      idx <= 1);
                  return (
                    <div key={step} className="flex-1 min-w-[100px] flex flex-col items-center">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center mb-1 text-xs font-bold ${
                          order.status === 'Bekor qilingan'
                            ? 'bg-red-100 text-red-700'
                            : isCurrent
                            ? 'bg-copper-600 text-white ring-4 ring-copper-100'
                            : isDone
                            ? 'bg-emerald-600 text-white'
                            : 'bg-ivory-200 dark:bg-ink-800 text-ink-400'
                        }`}
                      >
                        {idx + 1}
                      </div>
                      <span className={isCurrent ? 'text-copper-600 font-bold' : 'text-ink-500'}>
                        {step}
                      </span>
                    </div>
                  );
                }
              )}
            </div>
            {order.status === 'Bekor qilingan' && (
              <p className="text-center text-xs text-red-600 font-bold mt-2">
                Ushbu buyurtma bekor qilingan va mahsulotlar omborga qaytarilgan.
              </p>
            )}
          </div>

          {/* Items Table */}
          <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-ivory-200 dark:border-ink-800 font-serif font-bold text-sm">
              Buyurtma qilingan kitoblar
            </div>
            <div className="divide-y divide-ivory-200 dark:divide-ink-800">
              {order.items?.map((item, idx) => (
                <div key={idx} className="p-4 flex items-center justify-between text-xs">
                  <div>
                    <h5 className="font-bold text-ink-900 dark:text-ivory-100">{item.title}</h5>
                    <span className="text-ink-500">Muallif: {item.author}</span>
                  </div>
                  <div className="text-right">
                    <span className="block font-bold">
                      {item.quantity} x {formatUZS(item.price)}
                    </span>
                    <span className="text-ink-400 font-semibold">{formatUZS(item.subtotal)}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Shipping & Payment Info Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="p-5 rounded-lg bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 space-y-2 text-xs">
              <h4 className="font-serif font-bold text-sm text-ink-900 dark:text-ivory-100 mb-2">
                Yetkazib berish manzili
              </h4>
              <p>
                <span className="text-ink-500">Qabul qiluvchi:</span>{' '}
                <span className="font-semibold">{order.shippingAddress?.fullName}</span>
              </p>
              <p>
                <span className="text-ink-500">Telefon:</span>{' '}
                <span className="font-semibold">{order.shippingAddress?.phone}</span>
              </p>
              <p>
                <span className="text-ink-500">Manzil:</span>{' '}
                <span className="font-semibold">
                  {order.shippingAddress?.city}, {order.shippingAddress?.address}
                </span>
              </p>
              {order.notes && (
                <p>
                  <span className="text-ink-500">Eslatma:</span> {order.notes}
                </p>
              )}
            </div>

            <div className="p-5 rounded-lg bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 space-y-2 text-xs">
              <h4 className="font-serif font-bold text-sm text-ink-900 dark:text-ivory-100 mb-2">
                Moliyaviy hisobot
              </h4>
              <div className="flex justify-between">
                <span className="text-ink-500">Oraliq summa:</span>
                <span className="font-semibold">{formatUZS(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-burgundy-700 font-semibold">
                  <span>Chegirma:</span>
                  <span>-{formatUZS(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-ink-500">Yetkazib berish:</span>
                <span className="font-semibold">
                  {order.shippingCost === 0 ? 'BEPUL' : formatUZS(order.shippingCost)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-ivory-200 dark:border-ink-800 font-bold text-sm">
                <span>Jami to‘lov:</span>
                <span className="text-burgundy-800 dark:text-burgundy-400">
                  {formatUZS(order.totalAmount)}
                </span>
              </div>
              <div className="pt-2 text-[11px] text-ink-400">
                To‘lov turi: <span className="uppercase font-semibold">{order.paymentMethod}</span> ({order.paymentStatus})
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
