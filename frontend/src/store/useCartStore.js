import { create } from 'zustand';
import { cartService } from '../services/cartService';

export const useCartStore = create((set, get) => ({
  items: [],
  totalItems: 0,
  subtotal: 0,
  isLoading: false,

  fetchCart: async () => {
    try {
      set({ isLoading: true });
      const res = await cartService.getCart();
      if (res.success && res.data) {
        set({
          items: res.data.items || [],
          totalItems: res.data.totalItems || 0,
          subtotal: res.data.subtotal || 0,
          isLoading: false,
        });
      }
    } catch {
      set({ items: [], totalItems: 0, subtotal: 0, isLoading: false });
    }
  },

  addToCart: async (bookId, quantity = 1) => {
    await cartService.addToCart(bookId, quantity);
    await get().fetchCart();
  },

  updateQuantity: async (bookId, quantity) => {
    await cartService.updateQuantity(bookId, quantity);
    await get().fetchCart();
  },

  removeFromCart: async (bookId) => {
    await cartService.removeFromCart(bookId);
    await get().fetchCart();
  },

  clearCart: async () => {
    await cartService.clearCart();
    set({ items: [], totalItems: 0, subtotal: 0 });
  },
}));
