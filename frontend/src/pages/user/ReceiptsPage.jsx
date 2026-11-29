import React, { useEffect, useState } from 'react';
import { Receipt as ReceiptIcon, Eye, Printer } from 'lucide-react';
import { receiptService } from '../../services/receiptService';
import { formatUZS, formatDate } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ReceiptView } from '../../components/receipt/ReceiptView';
import { EmptyState } from '../../components/common/EmptyState';

export const ReceiptsPage = () => {
  const [receipts, setReceipts] = useState([]);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    receiptService
      .getMyReceipts()
      .then((res) => {
        if (res.success) setReceipts(res.data || []);
      })
      .finally(() => setIsLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
      <div className="pb-4 border-b border-ivory-300 dark:border-ink-800">
        <h1 className="font-serif font-black text-2xl sm:text-3xl text-ink-950 dark:text-ivory-50">
          Elektron cheklarim
        </h1>
        <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
          Barcha rasmiy xarid cheklaringiz tarixi va PDF/chop etish imkoniyati
        </p>
      </div>

      {!isLoading && receipts.length === 0 ? (
        <EmptyState
          icon={ReceiptIcon}
          title="Cheklar mavjud emas"
          description="Sizda hali tasdiqlangan elektron cheklar mavjud emas."
        />
      ) : (
        <div className="bg-white dark:bg-ink-900 rounded-lg border border-ivory-300 dark:border-ink-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-ivory-100 dark:bg-ink-950 text-ink-700 dark:text-ink-300 uppercase tracking-wider font-semibold border-b border-ivory-200 dark:border-ink-800">
                <tr>
                  <th className="py-3 px-4">Chek №</th>
                  <th className="py-3 px-4">Sana</th>
                  <th className="py-3 px-4">Kitoblar soni</th>
                  <th className="py-3 px-4">To‘lov turi</th>
                  <th className="py-3 px-4">Summa</th>
                  <th className="py-3 px-4 text-right">Amal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ivory-200 dark:divide-ink-800">
                {receipts.map((rcp) => (
                  <tr key={rcp._id} className="hover:bg-ivory-50 dark:hover:bg-ink-800/40">
                    <td className="py-3 px-4 font-mono font-bold text-copper-700 dark:text-copper-400">
                      {rcp.receiptNumber}
                    </td>
                    <td className="py-3 px-4 text-ink-500">{formatDate(rcp.issuedAt || rcp.createdAt)}</td>
                    <td className="py-3 px-4">{rcp.items?.length || 0} ta nomdagi</td>
                    <td className="py-3 px-4">{rcp.paymentMethod}</td>
                    <td className="py-3 px-4 font-bold">{formatUZS(rcp.totalAmount)}</td>
                    <td className="py-3 px-4 text-right">
                      <Button
                        onClick={() => setSelectedReceipt(rcp)}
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
      )}

      {/* View / Print Receipt Modal */}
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
