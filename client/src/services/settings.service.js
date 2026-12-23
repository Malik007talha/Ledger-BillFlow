import { api } from './api';

export const settingsService = {
  business: () => api.get('/business'),
  saveBusiness: (d) => api.put('/business', d),
  get: () => api.get('/settings'),
  save: (d) => api.put('/settings', d),
};
