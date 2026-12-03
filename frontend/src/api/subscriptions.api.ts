import { apiClient } from './client';
import type {
  Category,
  Subscription,
  SubscriptionPayload,
  SubscriptionStatus,
} from '@/types';

export const subscriptionsApi = {
  list: async (params?: { status?: SubscriptionStatus; categoryId?: string }): Promise<Subscription[]> => {
    const { data } = await apiClient.get<Subscription[]>('/subscriptions', { params });
    return data;
  },

  create: async (payload: SubscriptionPayload): Promise<Subscription> => {
    const { data } = await apiClient.post<Subscription>('/subscriptions', payload);
    return data;
  },

  update: async (id: string, payload: SubscriptionPayload): Promise<Subscription> => {
    const { data } = await apiClient.put<Subscription>(`/subscriptions/${id}`, payload);
    return data;
  },

  updateStatus: async (id: string, status: SubscriptionStatus): Promise<Subscription> => {
    const { data } = await apiClient.patch<Subscription>(`/subscriptions/${id}/status`, { status });
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/subscriptions/${id}`);
  },
};

export const categoriesApi = {
  list: async (): Promise<Category[]> => {
    const { data } = await apiClient.get<Category[]>('/categories');
    return data;
  },

  create: async (payload: {
    name: string;
    colorHex: string;
    icon: string;
    monthlyBudgetLimit: number | null;
  }): Promise<Category> => {
    const { data } = await apiClient.post<Category>('/categories', payload);
    return data;
  },

  remove: async (id: string): Promise<void> => {
    await apiClient.delete(`/categories/${id}`);
  },
};
