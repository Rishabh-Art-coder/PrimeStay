import api from './client';

export const listingsApi = {
  getAll: (params) => api.get('/listings', { params }),
  getMeta: () => api.get('/listings/meta'),
  getById: (id) => api.get(`/listings/${id}`),
  getMine: () => api.get('/listings/host/mine'),
  create: (payload) => api.post('/listings', payload),
  update: (id, payload) => api.put(`/listings/${id}`, payload),
  remove: (id) => api.delete(`/listings/${id}`),
};
