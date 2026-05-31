import axiosClient from './axiosClient';

export const userApi = {
  getAll: (params?: Record<string, unknown>) => axiosClient.get('/users', { params }),
  getById: (id: string) => axiosClient.get(`/users/${id}`),
  create: (data: unknown) => axiosClient.post('/users', data),
  update: (id: string, data: unknown) => axiosClient.put(`/users/${id}`, data),
  delete: (id: string) => axiosClient.delete(`/users/${id}`),
  changeStatus: (id: string, status: string) => axiosClient.post(`/users/${id}/status`, { status }),
};

export const roleApi = {
  getAll: () => axiosClient.get('/roles'),
  getById: (id: string) => axiosClient.get(`/roles/${id}`),
};

export const notificationApi = {
  getAll: (params?: Record<string, unknown>) => axiosClient.get('/notifications', { params }),
  markAsRead: (id: string) => axiosClient.post(`/notifications/${id}/read`),
  markAllAsRead: () => axiosClient.post('/notifications/read-all'),
};

export const reportApi = {
  getDashboardStats: () => axiosClient.get('/reports/dashboard'),
  getInventoryValuation: () => axiosClient.get('/reports/inventory-valuation'),
  getMovementHistory: (params?: Record<string, unknown>) => axiosClient.get('/reports/movement', { params }),
};
