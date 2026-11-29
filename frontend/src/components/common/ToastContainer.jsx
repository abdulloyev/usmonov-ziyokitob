import React from 'react';
import { useToastStore } from '../../store/useToastStore';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export const ToastContainer = () => {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-start gap-3 p-4 rounded-md shadow-lg border backdrop-blur-md transition-all duration-300 animate-slide-in ${
            toast.type === 'error'
              ? 'bg-burgundy-900/90 text-white border-burgundy-700'
              : toast.type === 'info'
              ? 'bg-ink-800/90 text-white border-ink-700'
              : 'bg-ink-900/95 text-ivory-50 border-copper-600/40'
          }`}
        >
          {toast.type === 'error' && <AlertCircle className="w-5 h-5 text-red-300 shrink-0 mt-0.5" />}
          {toast.type === 'info' && <Info className="w-5 h-5 text-blue-300 shrink-0 mt-0.5" />}
          {toast.type === 'success' && <CheckCircle2 className="w-5 h-5 text-copper-300 shrink-0 mt-0.5" />}

          <div className="flex-1 text-sm leading-snug">{toast.message}</div>

          <button
            onClick={() => removeToast(toast.id)}
            className="text-white/60 hover:text-white transition shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
};
