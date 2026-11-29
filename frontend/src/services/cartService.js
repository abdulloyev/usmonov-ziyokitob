import api from './api';

export const cartService = {
  getCart: () => api.get('/cart'),
  addToCart: (bookId, quantity = 1) => api.post('/cart/add', { bookId, quantity }),
  updateQuantity: (bookId, quantity) => api.put(`/cart/items/${bookId}`, { quantity }),
  removeFromCart: (bookId) => api.delete(`/cart/items/${bookId}`),
  clearCart: () => api.delete('/cart/clear'),
  // Wishlist
  getWishlist: () => api.get('/wishlist'),
  toggleWishlist: (bookId) => api.post('/wishlist/toggle', { bookId }),
};
