import api from './client';

export const authApi = {
  me: () => api.get('/auth/me'),
  login: (credentials) => api.post('/auth/login', credentials),
  register: (payload) => api.post('/auth/register', payload),
  logout: () => api.post('/auth/logout'),
  logoutAll: () => api.post('/auth/logout-all'),
  updateProfile: (payload) => api.put('/auth/profile', payload),
  changePassword: (payload) => api.put('/auth/password', payload),
  becomeHost: () => api.post('/auth/become-host'),
  getWishlist: () => api.get('/users/wishlist'),
  toggleWishlist: (listingId) => api.post(`/users/wishlist/${listingId}`),
};
