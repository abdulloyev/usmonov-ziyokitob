import React from 'react';
import { Loader2 } from 'lucide-react';

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  disabled = false,
  className = '',
  icon: Icon,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-medium rounded-md transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]';

  const variants = {
    primary:
      'bg-burgundy-800 hover:bg-burgundy-900 text-ivory-50 shadow-sm focus:ring-burgundy-700 dark:bg-burgundy-700 dark:hover:bg-burgundy-800',
    copper:
      'bg-copper-600 hover:bg-copper-700 text-white shadow-sm focus:ring-copper-500',
    secondary:
      'bg-ivory-200 hover:bg-ivory-300 text-ink-900 focus:ring-ivory-400 dark:bg-ink-800 dark:hover:bg-ink-700 dark:text-ivory-100',
    outline:
      'border border-ink-300 dark:border-ink-700 text-ink-900 dark:text-ivory-100 hover:bg-ivory-200/50 dark:hover:bg-ink-800/50 focus:ring-copper-500',
    ghost:
      'text-ink-700 dark:text-ink-200 hover:bg-ink-100 dark:hover:bg-ink-800 focus:ring-ink-500',
    danger:
      'bg-red-600 hover:bg-red-700 text-white shadow-sm focus:ring-red-500',
  };

  const sizes = {
    sm: 'text-xs px-2.5 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2 gap-2',
    lg: 'text-base px-6 py-2.5 gap-2.5',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      {children}
    </button>
  );
};
