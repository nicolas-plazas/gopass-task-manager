import { apiClient } from '@shared/services/apiClient';
import type { LoginPayload, RegisterPayload, AuthResponse, User } from '../types';
import type { IAuthService } from './IAuthService';

type ApiEnvelope<T> = { success: boolean; data: T };

export const authService: IAuthService = {
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const { data } = await apiClient.post<ApiEnvelope<AuthResponse>>('/auth/login', payload);
    return data.data;
  },

  register: async (payload: RegisterPayload): Promise<{ user: User }> => {
    const { data } = await apiClient.post<ApiEnvelope<{ user: User }>>('/auth/register', payload);
    return data.data;
  },

  me: async (): Promise<User> => {
    const { data } = await apiClient.get<ApiEnvelope<{ user: User }>>('/auth/me');
    return data.data.user;
  },
};
