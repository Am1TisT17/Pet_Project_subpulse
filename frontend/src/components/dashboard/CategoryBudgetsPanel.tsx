import type { CategoryAnalyticsItem } from '@/types';
import { formatMoney } from '@/lib/format';

interface CategoryBudgetsPanelProps {
  items: CategoryAnalyticsItem[];
  currency: string;
}

export function CategoryBudgetsPanel({ items, currency }: CategoryBudgetsPanelProps) {
  return (
    <section className="rounded-md border border-[#222733] bg-[#12151B] p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#EDF0F5]">Лимиты по категориям</h2>
        <span className="font-mono text-[11px] text-[#5B6370]">В мес. ({currency})</span>
      </div>

      {items.length === 0 ? (
        <p className="text-xs text-[#8E96A4]">Категорий пока нет.</p>
      ) : (
        <div className="space-y-4">
          {items.map((item) => {
            const pct = item.budgetUsagePercent ?? 0;
            const clamped = Math.min(100, Math.max(0, pct));
            const barColor =
              pct > 100 ? '#EF4444' : pct >= 85 ? '#F59E0B' : '#10B981';

            return (
              <div key={item.categoryId ?? item.categoryName}>
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2 font-medium text-[#EDF0F5]">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    <span>{item.categoryName}</span>
                  </div>
                  <div className="font-mono tabular-nums text-[#8E96A4]">
                    <span className="text-[#EDF0F5]">{formatMoney(item.monthlySpend, currency)}</span>
                    {item.monthlyBudgetLimit !== null
                      ? ` / ${formatMoney(item.monthlyBudgetLimit, currency)}`
                      : ''}
                  </div>
                </div>

                {item.monthlyBudgetLimit !== null && (
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1C212C]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${clamped}%`, backgroundColor: barColor }}
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
