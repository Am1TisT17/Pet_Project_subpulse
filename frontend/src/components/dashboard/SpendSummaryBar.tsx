import type { AnalyticsSummary } from '@/types';
import { formatMoney } from '@/lib/format';

interface SpendSummaryBarProps {
  summary?: AnalyticsSummary;
  loading: boolean;
}

export function SpendSummaryBar({ summary, loading }: SpendSummaryBarProps) {
  const currency = summary?.currency ?? 'USD';

  return (
    <section className="grid grid-cols-2 divide-y divide-[#222733] rounded-md border border-[#222733] bg-[#12151B] lg:grid-cols-4 lg:divide-x lg:divide-y-0">
      <div className="p-4 sm:p-5">
        <div className="font-mono text-[11px] uppercase tracking-wider text-[#5B6370]">
          Расходы в месяц
        </div>
        <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#EDF0F5]">
          {loading || !summary ? '...' : formatMoney(summary.monthlyTotal, currency)}
        </div>
        <div className="mt-1 text-xs text-[#8E96A4]">
          {summary ? `${summary.activeCount} активных подписок` : 'Загрузка'}
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <div className="font-mono text-[11px] uppercase tracking-wider text-[#5B6370]">
          Прогноз за год
        </div>
        <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#EDF0F5]">
          {loading || !summary ? '...' : formatMoney(summary.yearlyTotal, currency)}
        </div>
        <div className="mt-1 text-xs text-[#8E96A4]">
          При текущих активных планах
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <div className="font-mono text-[11px] uppercase tracking-wider text-[#5B6370]">
          Списания за 7 дней
        </div>
        <div className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#F59E0B]">
          {loading || !summary ? '...' : formatMoney(summary.upcoming7DaysTotal, currency)}
        </div>
        <div className="mt-1 text-xs text-[#8E96A4]">
          {summary ? `${summary.upcoming7DaysCount} платежей на неделе` : 'Загрузка'}
        </div>
      </div>

      <div className="p-4 sm:p-5">
        <div className="font-mono text-[11px] uppercase tracking-wider text-[#5B6370]">
          Крупнейшая категория
        </div>
        <div className="mt-2 truncate text-xl font-semibold text-[#EDF0F5]">
          {loading || !summary ? '...' : summary.mostExpensiveCategory ?? 'Нет данных'}
        </div>
        <div className="mt-1 text-xs text-[#8E96A4]">
          {summary && summary.pausedCount > 0
            ? `${summary.pausedCount} на паузе`
            : 'Все подписки активны'}
        </div>
      </div>
    </section>
  );
}
