import { useState } from 'react';
import { Pause, Play, Pencil, Trash2, Search } from 'lucide-react';
import type { Subscription, SubscriptionStatus } from '@/types';
import { daysUntilDate, formatDaysCountdown, formatMoney } from '@/lib/format';

interface SubscriptionsTableProps {
  subscriptions: Subscription[];
  onEdit: (sub: Subscription) => void;
  onToggleStatus: (sub: Subscription) => void;
  onDelete: (sub: Subscription) => void;
}

const CYCLE_LABEL: Record<string, string> = {
  WEEKLY: 'Неделя',
  MONTHLY: 'Месяц',
  QUARTERLY: 'Квартал',
  YEARLY: 'Год',
};

export function SubscriptionsTable({
  subscriptions,
  onEdit,
  onToggleStatus,
  onDelete,
}: SubscriptionsTableProps) {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | SubscriptionStatus>('ALL');

  const filtered = subscriptions.filter((sub) => {
    const matchesStatus = statusFilter === 'ALL' || sub.status === statusFilter;
    const matchesSearch = sub.name.toLowerCase().includes(search.trim().toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <section className="rounded-md border border-[#222733] bg-[#12151B]">
      <div className="flex flex-col gap-3 border-b border-[#222733] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#EDF0F5]">Все подписки</h2>
          <p className="text-xs text-[#8E96A4]">Показано {filtered.length} из {subscriptions.length}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#5B6370]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по названию"
              className="h-8 w-44 rounded border border-[#222733] bg-[#0B0D11] pl-8 pr-2.5 text-xs text-[#EDF0F5] outline-none focus:border-[#10B981]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | SubscriptionStatus)}
            className="h-8 rounded border border-[#222733] bg-[#0B0D11] px-2.5 text-xs text-[#EDF0F5] outline-none focus:border-[#10B981]"
          >
            <option value="ALL">Все статусы</option>
            <option value="ACTIVE">Активные</option>
            <option value="PAUSED">На паузе</option>
            <option value="CANCELLED">Отменённые</option>
          </select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 text-center text-xs text-[#8E96A4]">
          Подписок по выбранному фильтру нет.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#222733] bg-[#151921] font-mono text-[11px] uppercase text-[#5B6370]">
                <th className="px-4 py-2.5 font-medium">Сервис</th>
                <th className="px-4 py-2.5 font-medium">Категория</th>
                <th className="px-4 py-2.5 font-medium">Период</th>
                <th className="px-4 py-2.5 font-medium">След. списание</th>
                <th className="px-4 py-2.5 text-right font-medium">Сумма</th>
                <th className="px-4 py-2.5 text-right font-medium">Действия</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1D222D]">
              {filtered.map((sub) => {
                const days = daysUntilDate(sub.nextBillingDate);
                const paused = sub.status !== 'ACTIVE';

                return (
                  <tr
                    key={sub.id}
                    className={`transition-colors hover:bg-[#161A22] ${paused ? 'opacity-55' : ''}`}
                  >
                    <td className="px-4 py-3 font-medium text-[#EDF0F5]">
                      <div>{sub.name}</div>
                      {sub.status !== 'ACTIVE' && (
                        <span className="mt-0.5 inline-block font-mono text-[10px] uppercase text-[#8E96A4]">
                          {sub.status}
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3 text-[#8E96A4]">
                      {sub.categoryName ? (
                        <span className="inline-flex items-center gap-1.5">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: sub.categoryColor ?? '#64748B' }}
                          />
                          {sub.categoryName}
                        </span>
                      ) : (
                        'Без категории'
                      )}
                    </td>

                    <td className="px-4 py-3 text-[#8E96A4]">
                      {CYCLE_LABEL[sub.billingCycle] ?? sub.billingCycle}
                    </td>

                    <td className="px-4 py-3 font-mono text-[11px]">
                      <div className="text-[#EDF0F5]">{sub.nextBillingDate}</div>
                      <div className={days <= 2 && !paused ? 'text-[#F59E0B]' : 'text-[#5B6370]'}>
                        {formatDaysCountdown(days)}
                      </div>
                    </td>

                    <td className="px-4 py-3 text-right font-mono font-medium tabular-nums text-[#EDF0F5]">
                      {formatMoney(sub.amount, sub.currency)}
                    </td>

                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleStatus(sub)}
                          title={sub.status === 'ACTIVE' ? 'Поставить на паузу' : 'Возобновить'}
                          className="rounded p-1.5 text-[#8E96A4] hover:bg-[#1E232E] hover:text-[#EDF0F5]"
                        >
                          {sub.status === 'ACTIVE' ? (
                            <Pause className="h-3.5 w-3.5" />
                          ) : (
                            <Play className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => onEdit(sub)}
                          title="Редактировать"
                          className="rounded p-1.5 text-[#8E96A4] hover:bg-[#1E232E] hover:text-[#EDF0F5]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(sub)}
                          title="Удалить"
                          className="rounded p-1.5 text-[#8E96A4] hover:bg-[#1E232E] hover:text-[#EF4444]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
