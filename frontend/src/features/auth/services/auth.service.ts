import { apiClient } from '../../../services/api-client';
import type { ApiResponse } from '../../../types/api';
import type { Admin, AuthData, LoginPayload } from '../types/auth.types';

export const authService = {
  async login(payload: LoginPayload): Promise<Admin> {
    const { data } = await apiClient.post<ApiResponse<AuthData>>('/auth/login', payload);
    return data.data.admin;
  },

  async logout(): Promise<void> {
    await apiClient.post('/auth/logout');
  },

  async getCurrentAdmin(): Promise<Admin> {
    const { data } = await apiClient.get<ApiResponse<AuthData>>('/auth/me');
    return data.data.admin;
  },
};
