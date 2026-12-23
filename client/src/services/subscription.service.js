import { api } from './api';

export const subscriptionService = {
  list: (params) => api.get('/subscriptions', { params }),
  get: (id) => api.get(`/subscriptions/${id}`),
  create: (d) => api.post('/subscriptions', d),
  cancel: (id, atPeriodEnd) => api.post(`/subscriptions/${id}/cancel`, { atPeriodEnd }),
  resume: (id) => api.post(`/subscriptions/${id}/resume`),
};
