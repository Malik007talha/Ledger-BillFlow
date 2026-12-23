import { api } from './api';

export const planService = {
  list: (params) => api.get('/plans', { params }),
  get: (id) => api.get(`/plans/${id}`),
  create: (d) => api.post('/plans', d),
  update: (id, d) => api.put(`/plans/${id}`, d),
  remove: (id) => api.delete(`/plans/${id}`),
};
