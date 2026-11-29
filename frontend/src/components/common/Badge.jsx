import React from 'react';

export const Badge = ({ children, variant = 'default', size = 'sm', className = '' }) => {
  const variants = {
    default: 'bg-ivory-200 dark:bg-ink-800 text-ink-800 dark:text-ivory-200 border-ivory-300 dark:border-ink-700',
    primary: 'bg-burgundy-100 dark:bg-burgundy-950/60 text-burgundy-800 dark:text-burgundy-300 border-burgundy-200 dark:border-burgundy-800',
    copper: 'bg-copper-50 dark:bg-copper-950/40 text-copper-700 dark:text-copper-300 border-copper-200 dark:border-copper-800',
    success: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    warning: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    danger: 'bg-red-50 dark:bg-red-950/40 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800',
    info: 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800',
  };

  // Special order status helper mapping
  if (typeof children === 'string') {
    if (children === 'Yangi') variant = 'info';
    else if (children === 'Tasdiqlangan') variant = 'primary';
    else if (children === 'Tayyorlanmoqda') variant = 'warning';
    else if (children === 'Yetkazilmoqda') variant = 'copper';
    else if (children === 'Yakunlangan') variant = 'success';
    else if (children === 'Bekor qilingan') variant = 'danger';
    else if (children === 'ochiq') variant = 'success';
    else if (children === 'yopiq') variant = 'default';
  }

  const sizes = {
    xs: 'text-[10px] px-1.5 py-0.5',
    sm: 'text-xs px-2.5 py-1',
    md: 'text-sm px-3 py-1.5',
  };

  return (
    <span
      className={`inline-flex items-center font-medium border rounded-full ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </span>
  );
};
