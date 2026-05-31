import type { AuthUser, LoginResponse } from '../types/auth';

const ACCESS_TOKEN_KEY = 'wms.accessToken';
const REFRESH_TOKEN_KEY = 'wms.refreshToken';
const USER_KEY = 'wms.user';

export const getAccessToken = () => localStorage.getItem(ACCESS_TOKEN_KEY);

export const getRefreshToken = () => localStorage.getItem(REFRESH_TOKEN_KEY);

export const setAuthSession = (loginResponse: LoginResponse) => {
  localStorage.setItem(ACCESS_TOKEN_KEY, loginResponse.accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, loginResponse.refreshToken);
  localStorage.setItem(USER_KEY, JSON.stringify(loginResponse.user));
};

export const getAuthUser = (): AuthUser | null => {
  const raw = localStorage.getItem(USER_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    clearAuthSession();
    return null;
  }
};

export const clearAuthSession = () => {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem('wms-auth');
};

export const isAuthenticated = () => Boolean(getAccessToken() && getRefreshToken());
