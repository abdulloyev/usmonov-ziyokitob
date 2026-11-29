import { create } from 'zustand';
import { cartService } from '../services/cartService';

export const useWishlistStore = create((set, get) => ({
  books: [],
  isLoading: false,

  fetchWishlist: async () => {
    try {
      set({ isLoading: true });
      const res = await cartService.getWishlist();
      if (res.success) {
        set({ books: res.data || [], isLoading: false });
      }
    } catch {
      set({ books: [], isLoading: false });
    }
  },

  toggleWishlist: async (bookId) => {
    const res = await cartService.toggleWishlist(bookId);
    await get().fetchWishlist();
    return res;
  },

  isWishlisted: (bookId) => {
    return get().books.some((b) => b._id === bookId || b.id === bookId);
  },
}));
