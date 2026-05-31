import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '../api/auth.api';
import type { AuthUser, ChangePasswordRequest } from '../types/auth';
import { clearAuthSession, getAccessToken, getAuthUser, getRefreshToken, setAuthSession } from '../utils/authStorage';
import { getPermissionsByRole, type Permission, type Role } from '../utils/permissions';

export type User = AuthUser;

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  refreshToken: string | null;
  permissions: Permission[];
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  loadMe: () => Promise<void>;
  refreshSession: () => Promise<void>;
  logout: () => Promise<void>;
  changePassword: (payload: ChangePasswordRequest) => Promise<void>;
  clearError: () => void;
  updateTokens: (accessToken: string, refreshToken: string) => void;
  updateUser: (user: Partial<AuthUser>) => void;
}

const getUserPermissions = (user: AuthUser | null): Permission[] => {
  if (!user) return [];
  return user.permissions?.length ? user.permissions : getPermissionsByRole(user.role as Role);
};

const storedUser = getAuthUser();

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: storedUser,
      accessToken: getAccessToken(),
      refreshToken: getRefreshToken(),
      permissions: getUserPermissions(storedUser),
      isAuthenticated: Boolean(getAccessToken() && getRefreshToken()),
      isLoading: false,
      error: null,

      login: async (email, password) => {
        set({ isLoading: true, error: null });
        try {
          const response = await authApi.login({ email, password });
          setAuthSession(response);
          set({
            user: response.user,
            accessToken: response.accessToken,
            refreshToken: response.refreshToken,
            permissions: getUserPermissions(response.user),
            isAuthenticated: true,
            isLoading: false,
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Đăng nhập thất bại.';
          set({ error: message, isLoading: false, isAuthenticated: false });
          throw error;
        }
      },

      loadMe: async () => {
        if (!getAccessToken()) {
          set({ isAuthenticated: false, user: null, permissions: [] });
          return;
        }

        set({ isLoading: true, error: null });
        try {
          const user = await authApi.me();
          const accessToken = getAccessToken();
          const refreshToken = getRefreshToken();
          if (accessToken && refreshToken) {
            localStorage.setItem('wms.user', JSON.stringify(user));
          }
          set({
            user,
            accessToken,
            refreshToken,
            permissions: getUserPermissions(user),
            isAuthenticated: Boolean(accessToken && refreshToken),
            isLoading: false,
          });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Không thể tải thông tin người dùng.';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      refreshSession: async () => {
        const refreshToken = getRefreshToken();
        if (!refreshToken) throw new Error('Không có refresh token.');
        const response = await authApi.refresh(refreshToken);
        setAuthSession(response);
        set({
          user: response.user,
          accessToken: response.accessToken,
          refreshToken: response.refreshToken,
          permissions: getUserPermissions(response.user),
          isAuthenticated: true,
        });
      },

      logout: async () => {
        const refreshToken = get().refreshToken || getRefreshToken();
        try {
          if (refreshToken) await authApi.logout(refreshToken);
        } catch (error) {
          console.warn('Logout API thất bại, vẫn xóa phiên đăng nhập ở frontend.', error);
        } finally {
          clearAuthSession();
          set({
            user: null,
            accessToken: null,
            refreshToken: null,
            permissions: [],
            isAuthenticated: false,
            isLoading: false,
            error: null,
          });
        }
      },

      changePassword: async (payload) => {
        set({ isLoading: true, error: null });
        try {
          await authApi.changePassword(payload);
          set({ isLoading: false });
        } catch (error) {
          const message = error instanceof Error ? error.message : 'Đổi mật khẩu thất bại.';
          set({ error: message, isLoading: false });
          throw error;
        }
      },

      clearError: () => set({ error: null }),

      updateTokens: (accessToken, refreshToken) => {
        const user = get().user;
        if (user) setAuthSession({ accessToken, refreshToken, expiresIn: 0, tokenType: 'Bearer', user });
        set({ accessToken, refreshToken });
      },

      updateUser: (userData) => {
        const current = get().user;
        if (!current) return;
        const updated = { ...current, ...userData };
        localStorage.setItem('wms.user', JSON.stringify(updated));
        set({ user: updated, permissions: getUserPermissions(updated) });
      },
    }),
    {
      name: 'wms-auth',
      version: 2,
      migrate: (persistedState) => {
        const state = persistedState as Partial<AuthState> | undefined;
        if (!state?.accessToken || state.accessToken === 'mock_access_token') {
          clearAuthSession();
          return {
            user: null,
            accessToken: null,
            refreshToken: null,
            permissions: [],
            isAuthenticated: false,
            isLoading: false,
            error: null,
          } as unknown as AuthState;
        }
        return persistedState as AuthState;
      },
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        permissions: state.permissions,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
