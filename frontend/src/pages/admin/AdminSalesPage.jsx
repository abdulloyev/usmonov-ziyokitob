import React, { useEffect, useState } from 'react';
import { Search, RotateCcw, Eye, FileText, CheckCircle2 } from 'lucide-react';
import { posService } from '../../services/posService';
import { formatUZS, formatDate } from '../../utils/formatters';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ReceiptView } from '../../components/receipt/ReceiptView';
import { useToastStore } from '../../store/useToastStore';

export const AdminSalesPage = () => {
  const { addToast } = useToastStore();
  const [sales, setSales] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [refundModal, setRefundModal] = useState(null);
  const [refundReason, setRefundReason] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  const fetchSales = async () => {
    try {
      setIsLoading(true);
      const res = await posService.getSalesHistory({ search: search || undefined });
      if (res.success) setSales(res.data || []);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchSales();
  }, [search]);

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    if (!refundReason.trim()) return;

    try {
      const res = await posService.refundSale(refundModal._id, refundReason);
      addToast(res.message, 'success');
      setRefundModal(null);
      setRefundReason('');
      fetchSales();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-ivory-300 dark:border-ink-800">
        <h1 className="font-serif font-black text-2xl text-ink-950 dark:text-ivory-50">
          Kassa (POS) Sotuvlar tarixi
        </h1>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
          Kassadagi barcha jismoniy savdolar, to‘lov turlari va qaytarishlar
        </p>
      </div>

      <div className="relative max-w-md">
        <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Sotuv № yoki mijoz..."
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
                <th className="py-3 px-4">Sotuv №</th>
                <th className="py-3 px-4">Sana</th>
                <th className="py-3 px-4">Kassir</th>
                <th className="py-3 px-4">Mijoz</th>
                <th className="py-3 px-4">To‘lov turi</th>
                <th className="py-3 px-4">Summa</th>
                <th className="py-3 px-4">Holat</th>
                <th className="py-3 px-4 text-right">Amallar</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200 dark:divide-ink-800">
              {sales.map((s) => (
                <tr key={s._id} className="hover:bg-ivory-50 dark:hover:bg-ink-800/40">
                  <td className="py-3 px-4 font-mono font-bold text-copper-700 dark:text-copper-400">
                    {s.saleNumber}
                  </td>
                  <td className="py-3 px-4 text-ink-500">{formatDate(s.createdAt)}</td>
                  <td className="py-3 px-4 font-medium">{s.cashierName}</td>
                  <td className="py-3 px-4">{s.customerName}</td>
                  <td className="py-3 px-4 uppercase font-semibold">{s.paymentMethod}</td>
                  <td className="py-3 px-4 font-bold">{formatUZS(s.totalAmount)}</td>
                  <td className="py-3 px-4">
                    <Badge variant={s.status === 'yakunlangan' ? 'success' : 'danger'}>
                      {s.status}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    {s.receiptId && (
                      <Button
                        onClick={() => setSelectedReceipt(s.receiptId)}
                        variant="outline"
                        size="sm"
                        icon={Eye}
                      >
                        Chek
                      </Button>
                    )}
                    {s.status === 'yakunlangan' && (
                      <Button
                        onClick={() => {
                          setRefundModal(s);
                          setRefundReason('');
                        }}
                        variant="danger"
                        size="sm"
                        icon={RotateCcw}
                      >
                        Qaytarish
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Receipt Modal */}
      <Modal
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        title="Kassa cheki"
        maxWidth="max-w-md"
      >
        {selectedReceipt && <ReceiptView receipt={selectedReceipt} />}
      </Modal>

      {/* Refund Confirmation Modal */}
      <Modal
        isOpen={!!refundModal}
        onClose={() => setRefundModal(null)}
        title={`Sotuvni qaytarish — ${refundModal?.saleNumber}`}
      >
        <form onSubmit={handleRefundSubmit} className="space-y-4 text-xs">
          <p className="text-ink-600 dark:text-ink-400">
            Sotuv qaytarilganda, undagi barcha kitoblar ombor zaxirasiga avtomatik qaytariladi.
          </p>
          <Input
            label="Qaytarish sababi"
            required
            value={refundReason}
            onChange={(e) => setRefundReason(e.target.value)}
            placeholder="Mijoz boshqa kitobga almashtirmoqchi / brak"
          />
          <Button type="submit" variant="danger" size="md" className="w-full">
            Qaytarishni tasdiqlash
          </Button>
        </form>
      </Modal>
    </div>
  );
};
