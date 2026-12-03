export type BillingCycle = 'WEEKLY' | 'MONTHLY' | 'QUARTERLY' | 'YEARLY';
export type SubscriptionStatus = 'ACTIVE' | 'PAUSED' | 'CANCELLED';
export type CurrencyCode = 'USD' | 'EUR' | 'KZT' | 'RUB' | 'GBP';

export interface User {
  id: string;
  email: string;
  fullName: string;
  preferredCurrency: string;
  timezone: string;
  telegramLinked: boolean;
  demo: boolean;
}

export interface Category {
  id: string;
  name: string;
  colorHex: string;
  icon: string;
  monthlyBudgetLimit: number | null;
  createdAt: string;
}

export interface Subscription {
  id: string;
  categoryId: string | null;
  categoryName: string | null;
  categoryColor: string | null;
  name: string;
  providerUrl: string | null;
  amount: number;
  currency: string;
  billingCycle: BillingCycle;
  nextBillingDate: string;
  status: SubscriptionStatus;
  remindDaysBefore: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SubscriptionPayload {
  name: string;
  categoryId: string | null;
  providerUrl?: string;
  amount: number;
  currency: string;
  billingCycle: BillingCycle;
  nextBillingDate: string;
  status?: SubscriptionStatus;
  remindDaysBefore: number;
  notes?: string;
}

export interface AnalyticsSummary {
  currency: string;
  monthlyTotal: number;
  yearlyTotal: number;
  activeCount: number;
  pausedCount: number;
  upcoming7DaysTotal: number;
  upcoming7DaysCount: number;
  mostExpensiveCategory: string | null;
}

export interface CategoryAnalyticsItem {
  categoryId: string | null;
  categoryName: string;
  colorHex: string;
  icon: string;
  monthlySpend: number;
  monthlyBudgetLimit: number | null;
  budgetUsagePercent: number | null;
  subscriptionCount: number;
}

export interface MonthlyTrendPoint {
  monthKey: string;
  label: string;
  totalSpend: number;
}

export interface TelegramLinkResponse {
  code: string;
  botUsername: string;
  linkUrl: string;
  expiresInSeconds: number;
}

export interface NotificationLogItem {
  id: string;
  subscriptionId: string;
  subscriptionName: string;
  channel: string;
  billingDate: string;
  status: 'SENT' | 'FAILED';
  message: string;
  sentAt: string;
}
