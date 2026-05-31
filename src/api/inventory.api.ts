import axiosClient from './axiosClient';

export const inventoryApi = {
  getAll: (params?: Record<string, unknown>) => axiosClient.get('/inventory', { params }),
  getByLocation: (locationId: string) => axiosClient.get(`/inventory/location/${locationId}`),
  getByProduct: (productId: string) => axiosClient.get(`/inventory/product/${productId}`),
  adjust: (data: unknown) => axiosClient.post('/inventory/adjust', data),
  getTransactions: (params?: Record<string, unknown>) => axiosClient.get('/inventory/transactions', { params }),
};

export const transferApi = {
  getAll: (params?: Record<string, unknown>) => axiosClient.get('/transfers', { params }),
  getById: (id: string) => axiosClient.get(`/transfers/${id}`),
  create: (data: unknown) => axiosClient.post('/transfers', data),
  approve: (id: string) => axiosClient.post(`/transfers/${id}/approve`),
  complete: (id: string) => axiosClient.post(`/transfers/${id}/complete`),
  cancel: (id: string, reason: string) => axiosClient.post(`/transfers/${id}/cancel`, { reason }),
};

export const cycleCountApi = {
  getAll: (params?: Record<string, unknown>) => axiosClient.get('/cycle-counts', { params }),
  getById: (id: string) => axiosClient.get(`/cycle-counts/${id}`),
  create: (data: unknown) => axiosClient.post('/cycle-counts', data),
  update: (id: string, data: unknown) => axiosClient.put(`/cycle-counts/${id}`, data),
  start: (id: string) => axiosClient.post(`/cycle-counts/${id}/start`),
  record: (id: string, data: unknown) => axiosClient.post(`/cycle-counts/${id}/record`, data),
  complete: (id: string) => axiosClient.post(`/cycle-counts/${id}/complete`),
  approve: (id: string) => axiosClient.post(`/cycle-counts/${id}/approve`),
  cancel: (id: string) => axiosClient.post(`/cycle-counts/${id}/cancel`),
};
