import { create } from 'zustand';

const initialDark =
  localStorage.getItem('ziyo_theme') === 'dark' ||
  (!localStorage.getItem('ziyo_theme') &&
    window.matchMedia('(prefers-color-scheme: dark)').matches);

if (initialDark) {
  document.documentElement.classList.add('dark');
} else {
  document.documentElement.classList.remove('dark');
}

export const useThemeStore = create((set) => ({
  isDarkMode: initialDark,
  toggleTheme: () => {
    set((state) => {
      const nextMode = !state.isDarkMode;
      if (nextMode) {
        document.documentElement.classList.add('dark');
        localStorage.setItem('ziyo_theme', 'dark');
      } else {
        document.documentElement.classList.remove('dark');
        localStorage.setItem('ziyo_theme', 'light');
      }
      return { isDarkMode: nextMode };
    });
  },
}));
