import client from './axiosClient';
import type { ApiResponse, AuthUser, ChangePasswordRequest, LoginRequest, LoginResponse } from '../types/auth';

const unwrap = <T>(response: ApiResponse<T>): T => {
  if (!response.success) {
    const apiError = response.error;
    const message = (typeof apiError === 'string' ? apiError : apiError?.message) || response.message || 'Yêu cầu thất bại.';
    throw new Error(message);
  }
  return response.data;
};

export const authApi = {
  async login(payload: LoginRequest): Promise<LoginResponse> {
    const response = await client.post<ApiResponse<LoginResponse>>('/api/auth/login', payload);
    return unwrap(response.data);
  },

  async me(): Promise<AuthUser> {
    const response = await client.get<ApiResponse<AuthUser>>('/api/auth/me');
    return unwrap(response.data);
  },

  async refresh(refreshToken: string): Promise<LoginResponse> {
    const response = await client.post<ApiResponse<LoginResponse>>('/api/auth/refresh', { refreshToken });
    return unwrap(response.data);
  },

  async logout(refreshToken: string): Promise<void> {
    await client.post<ApiResponse<null>>('/api/auth/logout', { refreshToken });
  },

  async changePassword(payload: ChangePasswordRequest): Promise<void> {
    await client.post<ApiResponse<null>>('/api/auth/change-password', payload);
  },

  async revokeAll(userId: number): Promise<string> {
    const response = await client.post<ApiResponse<string>>(`/api/auth/revoke-all/${userId}`);
    return unwrap(response.data);
  },
};
