import type { Subscription } from '@/types';
import { daysUntilDate, formatDaysCountdown, formatMoney } from '@/lib/format';

interface UpcomingRenewalsPanelProps {
  subscriptions: Subscription[];
}

export function UpcomingRenewalsPanel({ subscriptions }: UpcomingRenewalsPanelProps) {
  const upcoming = subscriptions
    .filter((s) => s.status === 'ACTIVE')
    .slice()
    .sort((a, b) => a.nextBillingDate.localeCompare(b.nextBillingDate))
    .slice(0, 6);

  return (
    <section className="rounded-md border border-[#222733] bg-[#12151B] p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-[#EDF0F5]">Ближайшие списания</h2>
        <span className="font-mono text-[11px] text-[#5B6370]">По дате</span>
      </div>

      {upcoming.length === 0 ? (
        <p className="text-xs text-[#8E96A4]">Нет активных подписок.</p>
      ) : (
        <div className="divide-y divide-[#1D222D]">
          {upcoming.map((sub) => {
            const days = daysUntilDate(sub.nextBillingDate);
            const urgent = days <= 2;

            return (
              <div key={sub.id} className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0">
                <div className="min-w-0 pr-3">
                  <div className="truncate text-xs font-medium text-[#EDF0F5]">{sub.name}</div>
                  <div className="mt-0.5 flex items-center gap-2 font-mono text-[11px] text-[#5B6370]">
                    <span>{sub.nextBillingDate}</span>
                    <span className={urgent ? 'text-[#F59E0B]' : 'text-[#8E96A4]'}>
                      {formatDaysCountdown(days)}
                    </span>
                  </div>
                </div>
                <div className="shrink-0 font-mono text-xs font-medium tabular-nums text-[#EDF0F5]">
                  {formatMoney(sub.amount, sub.currency)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
