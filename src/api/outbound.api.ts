import axiosClient from './axiosClient';

export const salesOrderApi = {
  getAll: (params?: Record<string, unknown>) => axiosClient.get('/sales-orders', { params }),
  getById: (id: string) => axiosClient.get(`/sales-orders/${id}`),
  create: (data: unknown) => axiosClient.post('/sales-orders', data),
  update: (id: string, data: unknown) => axiosClient.put(`/sales-orders/${id}`, data),
  delete: (id: string) => axiosClient.delete(`/sales-orders/${id}`),
  approve: (id: string) => axiosClient.post(`/sales-orders/${id}/approve`),
  cancel: (id: string, reason: string) => axiosClient.post(`/sales-orders/${id}/cancel`, { reason }),
};

export const outboundApi = {
  getAll: (params?: Record<string, unknown>) => axiosClient.get('/outbound-picking', { params }),
  getById: (id: string) => axiosClient.get(`/outbound-picking/${id}`),
  create: (data: unknown) => axiosClient.post('/outbound-picking', data),
  update: (id: string, data: unknown) => axiosClient.put(`/outbound-picking/${id}`, data),
  pick: (id: string, data: unknown) => axiosClient.post(`/outbound-picking/${id}/pick`, data),
  pack: (id: string, data: unknown) => axiosClient.post(`/outbound-picking/${id}/pack`, data),
  ship: (id: string) => axiosClient.post(`/outbound-picking/${id}/ship`),
  cancel: (id: string, reason: string) => axiosClient.post(`/outbound-picking/${id}/cancel`, { reason }),
};
