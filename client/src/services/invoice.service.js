import { api, downloadPdf } from './api';

export const invoiceService = {
  list: (params) => api.get('/invoices', { params }),
  get: (id) => api.get(`/invoices/${id}`),
  create: (d) => api.post('/invoices', d),
  finalize: (id) => api.post(`/invoices/${id}/finalize`),
  cancel: (id) => api.post(`/invoices/${id}/cancel`),
  email: (id) => api.post(`/invoices/${id}/email`),
  markPaid: (id, note) => api.post(`/invoices/${id}/mark-paid`, { note }),
  pdf: (id, name) => downloadPdf(`/invoices/${id}/pdf`, name),
};
