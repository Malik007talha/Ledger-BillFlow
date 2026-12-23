import { api } from './api';

export const dunningService = {
  queue: (params) => api.get('/dunning/queue', { params }),
  reminders: (params) => api.get('/dunning/reminders', { params }),
  attempts: (params) => api.get('/dunning/attempts', { params }),
  notifications: (params) => api.get('/notifications', { params }),
};
