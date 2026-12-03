import { apiClient } from './client';
import type {
  AnalyticsSummary,
  CategoryAnalyticsItem,
  MonthlyTrendPoint,
  NotificationLogItem,
  TelegramLinkResponse,
} from '@/types';

export const analyticsApi = {
  summary: async (currency: string): Promise<AnalyticsSummary> => {
    const { data } = await apiClient.get<AnalyticsSummary>('/analytics/summary', {
      params: { currency },
    });
    return data;
  },

  byCategory: async (currency: string): Promise<CategoryAnalyticsItem[]> => {
    const { data } = await apiClient.get<CategoryAnalyticsItem[]>('/analytics/by-category', {
      params: { currency },
    });
    return data;
  },

  monthlyTrend: async (currency: string, months = 6): Promise<MonthlyTrendPoint[]> => {
    const { data } = await apiClient.get<MonthlyTrendPoint[]>('/analytics/monthly-trend', {
      params: { currency, months },
    });
    return data;
  },

  rates: async (base: string): Promise<{ base: string; rates: Record<string, number> }> => {
    const { data } = await apiClient.get<{ base: string; rates: Record<string, number> }>('/currencies/rates', {
      params: { base },
    });
    return data;
  },
};

export const integrationsApi = {
  createTelegramLink: async (): Promise<TelegramLinkResponse> => {
    const { data } = await apiClient.post<TelegramLinkResponse>('/integrations/telegram/link-token');
    return data;
  },

  sendTestTelegram: async (): Promise<void> => {
    await apiClient.post('/integrations/telegram/test');
  },

  listNotifications: async (): Promise<NotificationLogItem[]> => {
    const { data } = await apiClient.get<NotificationLogItem[]>('/notifications');
    return data;
  },
};
