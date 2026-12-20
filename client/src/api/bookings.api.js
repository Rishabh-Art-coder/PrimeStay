import api from './client';

export const bookingsApi = {
  getMine: () => api.get('/bookings/mine'),
  getHost: () => api.get('/bookings/host'),
  create: (payload) => api.post('/bookings', payload),
  cancel: (id) => api.patch(`/bookings/${id}/cancel`),
};
