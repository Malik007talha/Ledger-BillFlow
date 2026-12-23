import { api } from './api';

export const authService = {
  me: () => api.get('/auth/me'),
  login: (d) => api.post('/auth/login', d),
  register: (d) => api.post('/auth/register', d),
  logout: () => api.post('/auth/logout'),
  forgot: (d) => api.post('/auth/forgot-password', d),
  reset: (d) => api.post('/auth/reset-password', d),
  profile: (d) => api.put('/auth/profile', d),
  password: (d) => api.put('/auth/password', d),
};
