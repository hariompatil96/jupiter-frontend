import { api, setToken, removeToken } from './api';
import { LoginCredentials, User } from '@/types';

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role?: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken?: string;
}

export interface ChangePasswordData {
  currentPassword: string;
  newPassword: string;
}

export const authService = {
  async register(data: RegisterData) {
    const response = await api.post<AuthResponse>('/auth/register', data);
    if (response.success && response.data?.accessToken) {
      setToken(response.data.accessToken);
    }
    return response;
  },

  async login(credentials: LoginCredentials) {
    const response = await api.post<AuthResponse>('/auth/login', credentials);
    if (response.success && response.data?.accessToken) {
      setToken(response.data.accessToken);
    }
    return response;
  },

  async refresh() {
    return api.post<{ accessToken: string }>('/auth/refresh');
  },

  async logout() {
    const response = await api.post<void>('/auth/logout');
    removeToken();
    return response;
  },

  async changePassword(data: ChangePasswordData) {
    return api.post<void>('/auth/change-password', data);
  },

  async getCurrentUser() {
    return api.get<User>('/auth/me');
  },
};
