import React, { useEffect, useState } from 'react';
import { Search, Eye, Filter } from 'lucide-react';
import { receiptService } from '../../services/receiptService';
import { formatUZS, formatDate } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ReceiptView } from '../../components/receipt/ReceiptView';
import { useToastStore } from '../../store/useToastStore';

export const AdminReceiptsPage = () => {
  const { addToast } = useToastStore();
  const [receipts, setReceipts] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchReceipts = async () => {
    try {
      setIsLoading(true);
      const res = await receiptService.getAllReceipts({
        search: search || undefined,
        type: selectedType || undefined,
      });
      if (res.success) setReceipts(res.data || []);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReceipts();
  }, [search, selectedType]);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-ivory-300 dark:border-ink-800">
        <h1 className="font-serif font-black text-2xl text-ink-950 dark:text-ivory-50">
          Barcha cheklar va tranzaksiyalar
        </h1>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
          Kassa va onlayn savdolarning elektron cheklari arxivi
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setSelectedType('')}
            className={`text-xs px-3 py-1.5 rounded-full font-medium ${
              !selectedType ? 'bg-burgundy-800 text-white font-bold' : 'border border-ivory-300 dark:border-ink-700'
            }`}
          >
            Barchasi
          </button>
          <button
            onClick={() => setSelectedType('pos_sale')}
            className={`text-xs px-3 py-1.5 rounded-full font-medium ${
              selectedType === 'pos_sale' ? 'bg-burgundy-800 text-white font-bold' : 'border border-ivory-300 dark:border-ink-700'
            }`}
          >
            Kassa cheklari
          </button>
          <button
            onClick={() => setSelectedType('order')}
            className={`text-xs px-3 py-1.5 rounded-full font-medium ${
              selectedType === 'order' ? 'bg-burgundy-800 text-white font-bold' : 'border border-ivory-300 dark:border-ink-700'
            }`}
          >
            Onlayn buyurtma cheklari
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-ink-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Chek № yoki mijoz..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full text-xs rounded-md border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 pl-9 pr-3 py-2 outline-none focus:ring-1 focus:ring-copper-500"
          />
        </div>
      </div>

      <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-ivory-100 dark:bg-ink-950 text-ink-700 dark:text-ink-300 uppercase tracking-wider font-semibold border-b border-ivory-200 dark:border-ink-800">
              <tr>
                <th className="py-3 px-4">Chek №</th>
                <th className="py-3 px-4">Turi</th>
                <th className="py-3 px-4">Sana va vaqt</th>
                <th className="py-3 px-4">Mijoz</th>
                <th className="py-3 px-4">Kassir</th>
                <th className="py-3 px-4">Summa</th>
                <th className="py-3 px-4 text-right">Ko‘rish / Chop etish</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ivory-200 dark:divide-ink-800">
              {receipts.map((r) => (
                <tr key={r._id} className="hover:bg-ivory-50 dark:hover:bg-ink-800/40">
                  <td className="py-3 px-4 font-mono font-bold text-copper-700 dark:text-copper-400">
                    {r.receiptNumber}
                  </td>
                  <td className="py-3 px-4">
                    <span className="capitalize px-2 py-0.5 rounded bg-ivory-200 dark:bg-ink-800 font-medium">
                      {r.type === 'pos_sale' ? 'Kassa sotuv' : 'Onlayn'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-ink-500">{formatDate(r.issuedAt || r.createdAt)}</td>
                  <td className="py-3 px-4 font-medium">{r.customerInfo?.name || 'Mehmon'}</td>
                  <td className="py-3 px-4">{r.cashierName}</td>
                  <td className="py-3 px-4 font-bold">{formatUZS(r.totalAmount)}</td>
                  <td className="py-3 px-4 text-right">
                    <Button onClick={() => setSelectedReceipt(r)} variant="outline" size="sm" icon={Eye}>
                      Chek
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={!!selectedReceipt}
        onClose={() => setSelectedReceipt(null)}
        title="Elektron kassa cheki"
        maxWidth="max-w-md"
      >
        {selectedReceipt && <ReceiptView receipt={selectedReceipt} />}
      </Modal>
    </div>
  );
};
