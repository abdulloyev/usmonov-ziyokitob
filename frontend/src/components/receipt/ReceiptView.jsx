import React, { useRef } from 'react';
import { Printer, Download, BookOpen, CheckCircle2 } from 'lucide-react';
import { Button } from '../common/Button';
import { formatUZS, formatReceiptDate } from '../../utils/formatters';

export const ReceiptView = ({ receipt, onPrint, isModal = false }) => {
  const printRef = useRef(null);

  if (!receipt) return null;

  const handleBrowserPrint = () => {
    window.print();
  };

  return (
    <div className="flex flex-col items-center">
      {/* Action Buttons for download / print */}
      <div className="no-print flex items-center gap-3 mb-6 w-full justify-end">
        <Button
          onClick={handleBrowserPrint}
          variant="primary"
          size="sm"
          icon={Printer}
        >
          Chekni chop etish (Termal / PDF)
        </Button>
      </div>

      {/* Printable Receipt Paper Container (80mm width standard thermal / A4 centered) */}
      <div
        ref={printRef}
        className="print-area bg-white text-ink-950 p-6 rounded-md border border-ivory-300 shadow-md font-mono text-xs w-full max-w-[360px]"
        style={{ color: '#000000', backgroundColor: '#ffffff' }}
      >
        {/* Header */}
        <div className="text-center pb-4 border-b border-dashed border-gray-400 space-y-1">
          <div className="flex items-center justify-center gap-1.5 font-bold font-serif text-base text-gray-900">
            <BookOpen className="w-5 h-5 text-gray-800" />
            <span>{receipt.storeInfo?.name || 'ZiyoKitob Adabiyot Markazi'}</span>
          </div>
          <p className="text-[11px] text-gray-600">{receipt.storeInfo?.address}</p>
          <p className="text-[11px] text-gray-600">Tel: {receipt.storeInfo?.phone}</p>
          {receipt.storeInfo?.inn && (
            <p className="text-[10px] text-gray-500">INN: {receipt.storeInfo.inn}</p>
          )}
        </div>

        {/* Receipt metadata */}
        <div className="py-3 border-b border-dashed border-gray-400 text-[11px] space-y-1">
          <div className="flex justify-between">
            <span className="text-gray-600">Chek №:</span>
            <span className="font-bold">{receipt.receiptNumber}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Sana:</span>
            <span>{formatReceiptDate(receipt.issuedAt || receipt.createdAt)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Kassir / Tizim:</span>
            <span>{receipt.cashierName || 'Onlayn tizim'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Mijoz:</span>
            <span>{receipt.customerInfo?.name || 'Mehmon mijoz'}</span>
          </div>
        </div>

        {/* Itemized List */}
        <div className="py-3 border-b border-dashed border-gray-400">
          <div className="grid grid-cols-12 text-[10px] font-bold text-gray-600 pb-1 border-b border-gray-300">
            <span className="col-span-6">Kitob</span>
            <span className="col-span-2 text-center">Soni</span>
            <span className="col-span-4 text-right">Summa</span>
          </div>
          <div className="space-y-2 pt-2">
            {receipt.items?.map((item, idx) => (
              <div key={idx} className="text-[11px]">
                <div className="font-semibold text-gray-900 leading-tight">
                  {item.title}
                </div>
                <div className="grid grid-cols-12 text-gray-600 text-[10px] pt-0.5">
                  <span className="col-span-6">
                    {formatUZS(item.price)} {item.discount > 0 && `(-${formatUZS(item.discount)})`}
                  </span>
                  <span className="col-span-2 text-center">x{item.quantity}</span>
                  <span className="col-span-4 text-right font-medium text-gray-900">
                    {formatUZS(item.total)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Financial Summary */}
        <div className="py-3 border-b border-dashed border-gray-400 space-y-1.5 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-600">Oraliq summa:</span>
            <span>{formatUZS(receipt.subtotal)}</span>
          </div>
          {receipt.discount > 0 && (
            <div className="flex justify-between text-red-600">
              <span>Chegirma:</span>
              <span>-{formatUZS(receipt.discount)}</span>
            </div>
          )}
          {receipt.shippingCost > 0 && (
            <div className="flex justify-between">
              <span className="text-gray-600">Yetkazib berish:</span>
              <span>{formatUZS(receipt.shippingCost)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-sm pt-1 border-t border-gray-300">
            <span>JAMI TO‘LOV:</span>
            <span>{formatUZS(receipt.totalAmount)}</span>
          </div>
        </div>

        {/* Payment info */}
        <div className="py-3 border-b border-dashed border-gray-400 text-[11px] space-y-1">
          <div className="flex justify-between">
            <span className="text-gray-600">To‘lov turi:</span>
            <span className="font-semibold">{receipt.paymentMethod}</span>
          </div>
          {receipt.cashReceived > 0 && (
            <>
              <div className="flex justify-between">
                <span className="text-gray-600">Qabul qilingan:</span>
                <span>{formatUZS(receipt.cashReceived)}</span>
              </div>
              <div className="flex justify-between font-semibold">
                <span>Qaytim:</span>
                <span>{formatUZS(receipt.changeGiven || 0)}</span>
              </div>
            </>
          )}
        </div>

        {/* QR Code and Footer message */}
        <div className="pt-4 text-center space-y-2">
          {/* Simulated QR Code SVG pattern */}
          <div className="flex justify-center">
            <div className="p-2 bg-white border border-gray-300 rounded inline-block">
              <svg className="w-20 h-20" viewBox="0 0 100 100">
                <rect x="0" y="0" width="100" height="100" fill="white" />
                {/* 3 Position Detection Patterns */}
                <rect x="5" y="5" width="25" height="25" fill="black" />
                <rect x="9" y="9" width="17" height="17" fill="white" />
                <rect x="13" y="13" width="9" height="9" fill="black" />

                <rect x="70" y="5" width="25" height="25" fill="black" />
                <rect x="74" y="9" width="17" height="17" fill="white" />
                <rect x="78" y="13" width="9" height="9" fill="black" />

                <rect x="5" y="70" width="25" height="25" fill="black" />
                <rect x="9" y="74" width="17" height="17" fill="white" />
                <rect x="13" y="78" width="9" height="9" fill="black" />

                {/* Random QR bit matrix simulation */}
                <rect x="35" y="10" width="6" height="6" fill="black" />
                <rect x="45" y="15" width="6" height="6" fill="black" />
                <rect x="55" y="8" width="6" height="6" fill="black" />
                <rect x="35" y="25" width="6" height="6" fill="black" />
                <rect x="45" y="35" width="6" height="6" fill="black" />
                <rect x="55" y="30" width="6" height="6" fill="black" />
                <rect x="10" y="45" width="6" height="6" fill="black" />
                <rect x="25" y="45" width="6" height="6" fill="black" />
                <rect x="35" y="50" width="6" height="6" fill="black" />
                <rect x="50" y="50" width="6" height="6" fill="black" />
                <rect x="65" y="45" width="6" height="6" fill="black" />
                <rect x="80" y="55" width="6" height="6" fill="black" />
                <rect x="40" y="70" width="6" height="6" fill="black" />
                <rect x="55" y="75" width="6" height="6" fill="black" />
                <rect x="70" y="70" width="6" height="6" fill="black" />
                <rect x="85" y="80" width="6" height="6" fill="black" />
                <rect x="45" y="85" width="6" height="6" fill="black" />
              </svg>
            </div>
          </div>
          <p className="text-[10px] text-gray-600">Chekni onlayn tekshirish uchun skaner qiling</p>
          <p className="text-[11px] font-serif font-bold text-gray-800 pt-1">
            {receipt.footerMessage || 'Xaridingiz uchun rahmat!'}
          </p>
        </div>
      </div>
    </div>
  );
};
