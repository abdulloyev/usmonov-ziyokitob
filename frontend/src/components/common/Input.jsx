import React from 'react';

export const Input = ({
  label,
  error,
  icon: Icon,
  className = '',
  id,
  ...props
}) => {
  const inputId = id || props.name || Math.random().toString(36).substring(7);

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold uppercase tracking-wider text-ink-700 dark:text-ink-200 mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative rounded-md shadow-sm">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-ink-400 dark:text-ink-500">
            <Icon className="w-4 h-4" />
          </div>
        )}
        <input
          id={inputId}
          className={`block w-full rounded-md border text-sm transition-all duration-150 focus:outline-none focus:ring-1 ${
            Icon ? 'pl-9' : 'pl-3.5'
          } pr-3.5 py-2 ${
            error
              ? 'border-red-500 bg-red-50/50 dark:bg-red-950/20 text-red-900 dark:text-red-200 focus:ring-red-500'
              : 'border-ivory-300 dark:border-ink-700 bg-white dark:bg-ink-900 text-ink-900 dark:text-ivory-100 placeholder-ink-400 dark:placeholder-ink-500 focus:border-copper-500 focus:ring-copper-500'
          } ${className}`}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-xs text-red-600 dark:text-red-400">{error}</p>}
    </div>
  );
};
