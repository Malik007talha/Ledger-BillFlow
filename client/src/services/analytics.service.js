import { api } from './api';

export const analyticsService = { revenue: (months) => api.get('/analytics/revenue', { params: { months } }) };
