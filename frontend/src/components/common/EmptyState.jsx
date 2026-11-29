import React from 'react';
import { BookOpen } from 'lucide-react';
import { Button } from './Button';

export const EmptyState = ({
  icon: Icon = BookOpen,
  title = 'Ma’lumot topilmadi',
  description = 'Hozircha bu yerda hech qanday ma’lumot mavjud emas.',
  actionLabel,
  onAction,
}) => {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center border-2 border-dashed border-ivory-300 dark:border-ink-800 rounded-lg my-6 bg-ivory-50/50 dark:bg-ink-900/30">
      <div className="w-14 h-14 rounded-full bg-ivory-200 dark:bg-ink-800 flex items-center justify-center text-copper-600 dark:text-copper-400 mb-4 shadow-inner">
        <Icon className="w-7 h-7" />
      </div>
      <h3 className="font-serif text-lg font-bold text-ink-900 dark:text-ivory-100 mb-1">
        {title}
      </h3>
      <p className="text-sm text-ink-600 dark:text-ink-400 max-w-sm mb-6">
        {description}
      </p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant="primary">
          {actionLabel}
        </Button>
      )}
    </div>
  );
};
