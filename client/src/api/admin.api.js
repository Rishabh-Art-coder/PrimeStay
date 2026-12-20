import api from './client';

export const adminApi = {
  getOverview: () => api.get('/admin/overview'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserRole: (id, payload) => api.patch(`/admin/users/${id}/role`, payload),
  revokeUserSessions: (id) => api.post(`/admin/users/${id}/revoke`),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getListings: () => api.get('/admin/listings'),
  toggleListing: (id, payload) => api.patch(`/admin/listings/${id}/toggle`, payload),
  deleteListing: (id) => api.delete(`/admin/listings/${id}`),
  getBookings: (params) => api.get('/admin/bookings', { params }),
  updateBookingStatus: (id, status) => api.patch(`/admin/bookings/${id}/status`, { status }),
  getReviews: () => api.get('/admin/reviews'),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),
};
