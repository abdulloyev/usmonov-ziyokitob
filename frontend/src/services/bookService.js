import api from './api';

export const bookService = {
  getBooks: (params) => api.get('/books', { params }),
  getBookBySlug: (slug) => api.get(`/books/slug/${slug}`),
  getBookById: (id) => api.get(`/books/${id}`),
  getFeaturedBooks: () => api.get('/books/featured'),
  getNewArrivals: () => api.get('/books/new-arrivals'),
  getBestsellers: () => api.get('/books/bestsellers'),
  getDiscountedBooks: () => api.get('/books/discounts'),
  getCategories: () => api.get('/categories'),
  getCategoryBySlug: (slug) => api.get(`/categories/${slug}`),
  // Admin endpoints
  createBook: (data) => api.post('/books', data),
  updateBook: (id, data) => api.put(`/books/${id}`, data),
  deleteBook: (id) => api.delete(`/books/${id}`),
  toggleBookStatus: (id) => api.patch(`/books/${id}/toggle-status`),
  createCategory: (data) => api.post('/categories', data),
  updateCategory: (id, data) => api.put(`/categories/${id}`, data),
  deleteCategory: (id) => api.delete(`/categories/${id}`),
  // Reviews
  getReviews: (bookId) => api.get(`/reviews/book/${bookId}`),
  addReview: (bookId, data) => api.post(`/reviews/book/${bookId}`, data),
};
