import React, { useEffect, useState } from 'react';
import { BarChart3, Calendar, Printer, DollarSign } from 'lucide-react';
import { posService } from '../../services/posService';
import { formatUZS } from '../../utils/formatters';
import { Button } from '../../components/common/Button';
import { useToastStore } from '../../store/useToastStore';

export const AdminReportsPage = () => {
  const { addToast } = useToastStore();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().slice(0, 10));
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchReport = async () => {
    try {
      setIsLoading(true);
      const res = await posService.getDailyReport(selectedDate);
      if (res.success) setReport(res.report);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [selectedDate]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-ivory-300 dark:border-ink-800 gap-4">
        <div>
          <h1 className="font-serif font-black text-2xl text-ink-950 dark:text-ivory-50">
            Kassa va Savdo hisobotlari
          </h1>
          <p className="text-xs text-ink-500 dark:text-ink-400 mt-1">
            Kun yakunidagi Z-Hisobot va kassa tushumlarining tahlili
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-xs rounded border border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 px-3 py-2"
          />
          <Button onClick={() => window.print()} variant="outline" size="sm" icon={Printer}>
            Chop etish
          </Button>
        </div>
      </div>

      {report && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-lg bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 space-y-2">
            <span className="text-xs text-ink-500 uppercase font-bold tracking-wider">
              Jami savdo tushumi
            </span>
            <div className="font-serif font-black text-2xl text-emerald-600">
              {formatUZS(report.totalRevenue)}
            </div>
            <p className="text-[11px] text-ink-400">Tanlangan sana bo‘yicha</p>
          </div>

          <div className="p-6 rounded-lg bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 space-y-2">
            <span className="text-xs text-ink-500 uppercase font-bold tracking-wider">
              Naqd pul tushumi
            </span>
            <div className="font-serif font-black text-2xl text-copper-600">
              {formatUZS(report.totalCash)}
            </div>
            <p className="text-[11px] text-ink-400">Kassadagi haqiqiy naqd pul</p>
          </div>

          <div className="p-6 rounded-lg bg-white dark:bg-ink-900 border border-ivory-300 dark:border-ink-800 space-y-2">
            <span className="text-xs text-ink-500 uppercase font-bold tracking-wider">
              Terminal (Karta) tushumi
            </span>
            <div className="font-serif font-black text-2xl text-burgundy-800 dark:text-burgundy-400">
              {formatUZS(report.totalCard)}
            </div>
            <p className="text-[11px] text-ink-400">Bank hisobiga tushgan summa</p>
          </div>
        </div>
      )}

      {/* Printable Report Summary Container */}
      {report && (
        <div className="bg-white dark:bg-ink-900 p-8 rounded-lg border border-ivory-300 dark:border-ink-800 shadow-sm max-w-xl mx-auto font-mono text-xs space-y-4">
          <div className="text-center pb-4 border-b border-dashed border-gray-400">
            <h3 className="font-serif font-bold text-base">ZiyoKitob Kassa Z-Hisoboti</h3>
            <p className="text-gray-500 text-[11px]">Sana: {report.date}</p>
          </div>

          <div className="space-y-2 py-2 border-b border-dashed border-gray-400">
            <div className="flex justify-between">
              <span>Bajarilgan sotuvlar:</span>
              <span className="font-bold">{report.completedSales} ta</span>
            </div>
            <div className="flex justify-between text-red-600">
              <span>Qaytarilgan tovarlar:</span>
              <span className="font-bold">{report.refundedSales} ta</span>
            </div>
            <div className="flex justify-between">
              <span>Berilgan chegirmalar summasi:</span>
              <span className="text-red-600 font-bold">-{formatUZS(report.totalDiscount)}</span>
            </div>
          </div>

          <div className="flex justify-between font-bold text-sm pt-2">
            <span>YAKUNIY TUSHUM:</span>
            <span className="text-emerald-700">{formatUZS(report.totalRevenue)}</span>
          </div>
        </div>
      )}
    </div>
  );
};
