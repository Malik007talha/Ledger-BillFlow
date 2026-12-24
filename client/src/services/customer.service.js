import { api, downloadPdf } from './api';

export const customerService = {
  list: (params) => api.get('/customers', { params }),
  get: (id) => api.get(`/customers/${id}`),
  create: (d) => api.post('/customers', d),
  update: (id, d) => api.put(`/customers/${id}`, d),
  archive: (id) => api.delete(`/customers/${id}`),
  permanentlyDelete: (id) => api.delete(`/customers/${id}/permanent`),
  restore: (id) => api.post(`/customers/${id}/restore`),
  invite: (id) => api.post(`/customers/${id}/invite`),
};

export const portalService = {
  dashboard: () => api.get('/portal/dashboard'),
  subscriptions: () => api.get('/portal/subscriptions'),
  cancel: (id) => api.post(`/portal/subscriptions/${id}/cancel`),
  resume: (id) => api.post(`/portal/subscriptions/${id}/resume`),
  invoices: (params) => api.get('/portal/invoices', { params }),
  invoice: (id) => api.get(`/portal/invoices/${id}`),
  pdf: (id, name) => downloadPdf(`/portal/invoices/${id}/pdf`, name),
  pay: (id, saveCard) => api.post(`/portal/invoices/${id}/pay`, { saveCard }),
  confirm: (id, paymentIntentId) => api.post(`/portal/invoices/${id}/confirm`, { paymentIntentId }),
  payments: (params) => api.get('/portal/payments', { params }),
  account: () => api.get('/portal/account'),
  updateAccount: (id, d) => api.put(`/portal/account/${id}`, d),
  removeCard: (id) => api.delete(`/portal/account/${id}/card`),
};
