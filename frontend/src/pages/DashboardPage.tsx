import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { TopNav } from '@/components/layout/TopNav';
import { SpendSummaryBar } from '@/components/dashboard/SpendSummaryBar';
import { MonthlyTrendChart } from '@/components/dashboard/MonthlyTrendChart';
import { UpcomingRenewalsPanel } from '@/components/dashboard/UpcomingRenewalsPanel';
import { CategoryBudgetsPanel } from '@/components/dashboard/CategoryBudgetsPanel';
import { SubscriptionsTable } from '@/components/subscriptions/SubscriptionsTable';
import { SubscriptionModal } from '@/components/subscriptions/SubscriptionModal';
import { analyticsApi } from '@/api/analytics.api';
import { categoriesApi, subscriptionsApi } from '@/api/subscriptions.api';
import { useAuth } from '@/hooks/useAuth';
import type { Subscription, SubscriptionPayload } from '@/types';

export function DashboardPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const [currency, setCurrency] = useState(user?.preferredCurrency ?? 'USD');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingSub, setEditingSub] = useState<Subscription | null>(null);

  const summaryQuery = useQuery({
    queryKey: ['analytics', 'summary', currency],
    queryFn: () => analyticsApi.summary(currency),
  });

  const byCategoryQuery = useQuery({
    queryKey: ['analytics', 'by-category', currency],
    queryFn: () => analyticsApi.byCategory(currency),
  });

  const trendQuery = useQuery({
    queryKey: ['analytics', 'trend', currency],
    queryFn: () => analyticsApi.monthlyTrend(currency, 6),
  });

  const subscriptionsQuery = useQuery({
    queryKey: ['subscriptions'],
    queryFn: () => subscriptionsApi.list(),
  });

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.list(),
  });

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] }),
      queryClient.invalidateQueries({ queryKey: ['analytics'] }),
      queryClient.invalidateQueries({ queryKey: ['categories'] }),
    ]);
  };

  const handleSaveSubscription = async (payload: SubscriptionPayload, editId?: string) => {
    if (editId) {
      await subscriptionsApi.update(editId, payload);
    } else {
      await subscriptionsApi.create(payload);
    }
    await invalidateAll();
  };

  const handleToggleStatus = async (sub: Subscription) => {
    const nextStatus = sub.status === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    await subscriptionsApi.updateStatus(sub.id, nextStatus);
    await invalidateAll();
  };

  const handleDelete = async (sub: Subscription) => {
    await subscriptionsApi.remove(sub.id);
    await invalidateAll();
  };

  return (
    <div className="min-h-screen bg-[#0B0D11] text-[#EDF0F5]">
      <TopNav
        currency={currency}
        onCurrencyChange={setCurrency}
        onAddSubscription={() => {
          setEditingSub(null);
          setModalOpen(true);
        }}
      />

      <main className="mx-auto max-w-[1280px] space-y-6 px-4 py-6 sm:px-6">
        {!user?.telegramLinked && (
          <div className="flex flex-col items-start justify-between gap-3 rounded-md border border-[#222733] bg-[#12151B] px-4 py-3 sm:flex-row sm:items-center">
            <div className="text-xs text-[#8E96A4]">
              Telegram-уведомления не подключены. Привяжите бота, чтобы получать напоминания за 2 дня до списания.
            </div>
            <Link
              to="/settings"
              className="shrink-0 rounded border border-[#2A3140] bg-[#181C24] px-3 py-1.5 text-xs font-medium text-[#EDF0F5] hover:border-[#10B981]"
            >
              Подключить Telegram
            </Link>
          </div>
        )}

        <SpendSummaryBar summary={summaryQuery.data} loading={summaryQuery.isLoading} />

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-8">
            <MonthlyTrendChart data={trendQuery.data ?? []} currency={currency} />
            <SubscriptionsTable
              subscriptions={subscriptionsQuery.data ?? []}
              onEdit={(sub) => {
                setEditingSub(sub);
                setModalOpen(true);
              }}
              onToggleStatus={(sub) => void handleToggleStatus(sub)}
              onDelete={(sub) => void handleDelete(sub)}
            />
          </div>

          <div className="space-y-6 lg:col-span-4">
            <UpcomingRenewalsPanel subscriptions={subscriptionsQuery.data ?? []} />
            <CategoryBudgetsPanel items={byCategoryQuery.data ?? []} currency={currency} />
          </div>
        </div>
      </main>

      <SubscriptionModal
        open={modalOpen}
        initial={editingSub}
        categories={categoriesQuery.data ?? []}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveSubscription}
      />
    </div>
  );
}
