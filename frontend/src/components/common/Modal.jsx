import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'max-w-lg',
}) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'auto';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-ink-950/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="flex min-h-full items-center justify-center p-4 text-center">
        <div
          className={`relative w-full ${maxWidth} transform overflow-hidden rounded-lg bg-ivory-50 dark:bg-ink-900 border border-ivory-300 dark:border-ink-700 p-6 text-left shadow-xl transition-all`}
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-ivory-200 dark:border-ink-800">
            <h3 className="font-serif text-lg font-bold text-ink-900 dark:text-ivory-50">
              {title}
            </h3>
            <button
              onClick={onClose}
              className="rounded-md p-1 text-ink-400 hover:text-ink-600 dark:hover:text-ivory-200 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="mt-4">{children}</div>
        </div>
      </div>
    </div>
  );
};
