import { create } from 'zustand';
import { authService } from '../services/authService';

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  fetchMe: async () => {
    try {
      set({ isLoading: true });
      const res = await authService.getMe();
      if (res.success && res.user) {
        set({ user: res.user, isAuthenticated: true, isLoading: false });
      } else {
        set({ user: null, isAuthenticated: false, isLoading: false });
      }
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (credentials) => {
    const res = await authService.login(credentials);
    if (res.success) {
      set({ user: res.user, isAuthenticated: true });
    }
    return res;
  },

  register: async (data) => {
    const res = await authService.register(data);
    if (res.success) {
      set({ user: res.user, isAuthenticated: true });
    }
    return res;
  },

  logout: async () => {
    try {
      await authService.logout();
    } finally {
      set({ user: null, isAuthenticated: false });
    }
  },

  updateProfile: async (data) => {
    const res = await authService.updateProfile(data);
    if (res.success && res.user) {
      set({ user: res.user });
    }
    return res;
  },
}));
