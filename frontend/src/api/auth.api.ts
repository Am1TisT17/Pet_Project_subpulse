import { apiClient } from './client';
import type { User } from '@/types';

export const authApi = {
  me: async (): Promise<User> => {
    const { data } = await apiClient.get<User>('/auth/me');
    return data;
  },

  demoLogin: async (): Promise<User> => {
    const { data } = await apiClient.post<User>('/auth/demo');
    return data;
  },

  login: async (email: string, password: string): Promise<User> => {
    const { data } = await apiClient.post<User>('/auth/login', { email, password });
    return data;
  },

  register: async (payload: {
    email: string;
    password: string;
    fullName: string;
    preferredCurrency: string;
  }): Promise<User> => {
    const { data } = await apiClient.post<User>('/auth/register', payload);
    return data;
  },

  updatePreferences: async (payload: {
    preferredCurrency?: string;
    timezone?: string;
  }): Promise<User> => {
    const { data } = await apiClient.patch<User>('/auth/preferences', payload);
    return data;
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout');
  },
};
