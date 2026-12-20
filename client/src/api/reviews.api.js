import api from './client';

export const reviewsApi = {
  getByListing: (listingId) => api.get(`/reviews/listing/${listingId}`),
  create: (listingId, payload) => api.post(`/reviews/listing/${listingId}`, payload),
  remove: (id) => api.delete(`/reviews/${id}`),
};
