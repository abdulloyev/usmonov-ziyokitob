import { create } from 'zustand';

export const usePOSStore = create((set, get) => ({
  cart: [],
  customer: {
    id: null,
    name: 'Mehmon mijoz',
    phone: '',
  },
  paymentMethod: 'naqd',
  cashReceived: 0,
  discountAmount: 0,
  notes: '',
  session: null,

  setSession: (session) => set({ session }),

  setCustomer: (customer) => set({ customer }),

  setPaymentMethod: (method) => set({ paymentMethod: method }),

  setCashReceived: (val) => set({ cashReceived: Number(val) || 0 }),

  setDiscountAmount: (val) => set({ discountAmount: Number(val) || 0 }),

  setNotes: (notes) => set({ notes }),

  addToCart: (book) => {
    const { cart } = get();
    const existingIndex = cart.findIndex((item) => item.book._id === book._id);

    const price = book.discountPrice && book.discountPrice > 0 ? book.discountPrice : book.price;

    if (existingIndex > -1) {
      const currentQty = cart[existingIndex].quantity;
      if (currentQty + 1 > book.stock) {
        throw new Error(`Omborda bu kitobdan faqat ${book.stock} ta mavjud!`);
      }
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      updated[existingIndex].subtotal =
        (price - updated[existingIndex].customDiscount) * updated[existingIndex].quantity;
      set({ cart: updated });
    } else {
      if (book.stock < 1) {
        throw new Error(`"${book.title}" omborda qolmagan!`);
      }
      set({
        cart: [
          ...cart,
          {
            book,
            quantity: 1,
            customDiscount: 0,
            unitPrice: price,
            subtotal: price,
          },
        ],
      });
    }
  },

  updateQuantity: (bookId, quantity) => {
    const { cart } = get();
    const item = cart.find((i) => i.book._id === bookId);
    if (!item) return;

    if (quantity > item.book.stock) {
      throw new Error(`Omborda faqat ${item.book.stock} ta mavjud!`);
    }

    if (quantity <= 0) {
      get().removeItem(bookId);
      return;
    }

    const updated = cart.map((i) => {
      if (i.book._id === bookId) {
        return {
          ...i,
          quantity,
          subtotal: (i.unitPrice - i.customDiscount) * quantity,
        };
      }
      return i;
    });

    set({ cart: updated });
  },

  setCustomDiscount: (bookId, discountPerUnit) => {
    const { cart } = get();
    const updated = cart.map((i) => {
      if (i.book._id === bookId) {
        const disc = Math.max(0, Math.min(Number(discountPerUnit) || 0, i.unitPrice));
        return {
          ...i,
          customDiscount: disc,
          subtotal: (i.unitPrice - disc) * i.quantity,
        };
      }
      return i;
    });
    set({ cart: updated });
  },

  removeItem: (bookId) => {
    set((state) => ({
      cart: state.cart.filter((item) => item.book._id !== bookId),
    }));
  },

  clearPOSCart: () => {
    set({
      cart: [],
      customer: { id: null, name: 'Mehmon mijoz', phone: '' },
      paymentMethod: 'naqd',
      cashReceived: 0,
      discountAmount: 0,
      notes: '',
    });
  },

  // Calculations
  getSubtotal: () => {
    return get().cart.reduce((sum, item) => sum + item.subtotal, 0);
  },

  getTotal: () => {
    const subtotal = get().getSubtotal();
    return Math.max(0, subtotal - (get().discountAmount || 0));
  },

  getChange: () => {
    const total = get().getTotal();
    const received = get().cashReceived;
    if (get().paymentMethod === 'karta') return 0;
    return Math.max(0, received - total);
  },
}));
