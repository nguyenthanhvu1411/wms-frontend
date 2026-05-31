export interface ApiError {
  message: string;
  details?: string;
  statusCode?: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string | null;
  error: ApiError | string | null;
}

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  fullName: string;
  role: string;
  warehouseId: number | null;
  isActive: boolean;
  permissions: string[];
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
  user: AuthUser;
}

export interface RefreshTokenRequest {
  refreshToken: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}
