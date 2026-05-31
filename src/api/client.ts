import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { ApiResponse, LoginResponse } from '../types/auth';
import { clearAuthSession, getAccessToken, getRefreshToken, setAuthSession } from '../utils/authStorage';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:7248';

interface RetriableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

let isRefreshing = false;
let refreshQueue: Array<{ resolve: (token: string) => void; reject: (error: unknown) => void }> = [];

const resolveQueue = (error: unknown, token?: string) => {
  refreshQueue.forEach((subscriber) => {
    if (error || !token) subscriber.reject(error);
    else subscriber.resolve(token);
  });
  refreshQueue = [];
};

const redirectToLogin = () => {
  clearAuthSession();
  if (window.location.pathname !== '/login') {
    window.location.href = '/login';
  }
};

const shouldSkipRefresh = (url?: string) => {
  if (!url) return true;
  return ['/api/auth/login', '/api/auth/refresh', '/api/auth/logout'].some((endpoint) => url.includes(endpoint));
};

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: { Accept: 'application/json' },
});

client.interceptors.request.use((config) => {
  if (config.url?.startsWith('/') && !config.url.startsWith('/api/')) {
    config.url = `/api${config.url}`;
  }

  if (typeof FormData !== 'undefined' && config.data instanceof FormData) {
    config.headers.delete?.('Content-Type');
    config.headers.delete?.('content-type');
  }

  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

client.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiResponse<unknown>>) => {
    const originalRequest = error.config as RetriableRequestConfig | undefined;
    const status = error.response?.status;

    if (!error.response) {
      console.error(
        'Không kết nối được backend WMS. Kiểm tra backend https://localhost:7248, HTTPS dev certificate và CORS.',
        error.message
      );
      return Promise.reject(new Error('Không kết nối được backend WMS. Vui lòng kiểm tra backend, HTTPS certificate hoặc CORS.'));
    }

    if (status === 401 && originalRequest && !originalRequest._retry && !shouldSkipRefresh(originalRequest.url)) {
      const refreshToken = getRefreshToken();
      const accessToken = getAccessToken();
      if (!refreshToken || !accessToken) {
        redirectToLogin();
        return Promise.reject(new Error('Phiên đăng nhập đã hết hạn.'));
      }

      if (isRefreshing) {
        return new Promise<string>((resolve, reject) => {
          refreshQueue.push({ resolve, reject });
        }).then((token) => {
          originalRequest.headers.Authorization = `Bearer ${token}`;
          return client(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshResponse = await axios.post<ApiResponse<LoginResponse>>(
          `${API_BASE_URL}/api/auth/refresh`,
          { refreshToken },
          { timeout: 15000, headers: { 'Content-Type': 'application/json' } }
        );

        if (!refreshResponse.data.success || !refreshResponse.data.data?.accessToken) {
          throw new Error(refreshResponse.data.message || 'Refresh token thất bại.');
        }

        setAuthSession(refreshResponse.data.data);
        resolveQueue(null, refreshResponse.data.data.accessToken);
        originalRequest.headers.Authorization = `Bearer ${refreshResponse.data.data.accessToken}`;
        return client(originalRequest);
      } catch (refreshError) {
        resolveQueue(refreshError);
        redirectToLogin();
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    const apiError = error.response.data?.error;
    const message =
      (typeof apiError === 'string' ? apiError : apiError?.message) ||
      error.response.data?.message ||
      (status === 400 ? 'Dữ liệu không hợp lệ. Vui lòng kiểm tra lại.' : null) ||
      (status === 401 ? 'Email hoặc mật khẩu không đúng.' : null) ||
      (status === 403 ? 'Bạn không có quyền thực hiện thao tác này.' : null) ||
      (status === 404 ? 'Không tìm thấy dữ liệu.' : null) ||
      (status && status >= 500 ? 'Lỗi máy chủ, vui lòng thử lại sau.' : null) ||
      'Đã xảy ra lỗi không xác định.';

    return Promise.reject(new Error(message));
  }
);

export default client;
