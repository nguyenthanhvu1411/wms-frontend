import axiosClient from './axiosClient';

export const supplierApi = {
  getAll: (params?: Record<string, unknown>) => axiosClient.get('/suppliers', { params }),
  getById: (id: string) => axiosClient.get(`/suppliers/${id}`),
  create: (data: unknown) => axiosClient.post('/suppliers', data),
  update: (id: string, data: unknown) => axiosClient.put(`/suppliers/${id}`, data),
  delete: (id: string) => axiosClient.delete(`/suppliers/${id}`),
};

export const purchaseOrderApi = {
  getAll: (params?: Record<string, unknown>) => axiosClient.get('/purchase-orders', { params }),
  getById: (id: string) => axiosClient.get(`/purchase-orders/${id}`),
  create: (data: unknown) => axiosClient.post('/purchase-orders', data),
  update: (id: string, data: unknown) => axiosClient.put(`/purchase-orders/${id}`, data),
  delete: (id: string) => axiosClient.delete(`/purchase-orders/${id}`),
  approve: (id: string) => axiosClient.post(`/purchase-orders/${id}/approve`),
  cancel: (id: string, reason: string) => axiosClient.post(`/purchase-orders/${id}/cancel`, { reason }),
};

export const inboundApi = {
  getAll: (params?: Record<string, unknown>) => axiosClient.get('/inbound-receipts', { params }),
  getById: (id: string) => axiosClient.get(`/inbound-receipts/${id}`),
  create: (data: unknown) => axiosClient.post('/inbound-receipts', data),
  update: (id: string, data: unknown) => axiosClient.put(`/inbound-receipts/${id}`, data),
  receive: (id: string, data: unknown) => axiosClient.post(`/inbound-receipts/${id}/receive`, data),
  complete: (id: string) => axiosClient.post(`/inbound-receipts/${id}/complete`),
  cancel: (id: string, reason: string) => axiosClient.post(`/inbound-receipts/${id}/cancel`, { reason }),
};
