import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useThemeStore } from '../../store/useThemeStore';

export const ThemeToggle = ({ className = '' }) => {
  const { isDarkMode, toggleTheme } = useThemeStore();

  return (
    <button
      onClick={toggleTheme}
      type="button"
      aria-label="Ranglar rejimini almashtirish"
      className={`p-2 rounded-md transition-colors text-ink-700 dark:text-ivory-200 hover:bg-ivory-200 dark:hover:bg-ink-800 ${className}`}
    >
      {isDarkMode ? (
        <Sun className="w-5 h-5 text-amber-400 hover:rotate-45 transition-transform" />
      ) : (
        <Moon className="w-5 h-5 text-ink-700 hover:-rotate-12 transition-transform" />
      )}
    </button>
  );
};
