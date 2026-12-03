import { useEffect, useState, type FormEvent } from 'react';
import { X, Loader2 } from 'lucide-react';
import type {
  BillingCycle,
  Category,
  Subscription,
  SubscriptionPayload,
  SubscriptionStatus,
} from '@/types';

interface SubscriptionModalProps {
  open: boolean;
  initial: Subscription | null;
  categories: Category[];
  onClose: () => void;
  onSave: (payload: SubscriptionPayload, editId?: string) => Promise<void>;
}

export function SubscriptionModal({
  open,
  initial,
  categories,
  onClose,
  onSave,
}: SubscriptionModalProps) {
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [billingCycle, setBillingCycle] = useState<BillingCycle>('MONTHLY');
  const [nextBillingDate, setNextBillingDate] = useState('');
  const [status, setStatus] = useState<SubscriptionStatus>('ACTIVE');
  const [remindDaysBefore, setRemindDaysBefore] = useState(2);
  const [providerUrl, setProviderUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    if (initial) {
      setName(initial.name);
      setCategoryId(initial.categoryId ?? '');
      setAmount(String(initial.amount));
      setCurrency(initial.currency);
      setBillingCycle(initial.billingCycle);
      setNextBillingDate(initial.nextBillingDate);
      setStatus(initial.status);
      setRemindDaysBefore(initial.remindDaysBefore);
      setProviderUrl(initial.providerUrl ?? '');
      setNotes(initial.notes ?? '');
    } else {
      const tomorrow = new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10);
      setName('');
      setCategoryId(categories[0]?.id ?? '');
      setAmount('');
      setCurrency('USD');
      setBillingCycle('MONTHLY');
      setNextBillingDate(tomorrow);
      setStatus('ACTIVE');
      setRemindDaysBefore(2);
      setProviderUrl('');
      setNotes('');
    }
    setError(null);
  }, [open, initial, categories]);

  if (!open) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsedAmount = Number(amount);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Укажите корректную сумму больше нуля.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(
        {
          name: name.trim(),
          categoryId: categoryId || null,
          providerUrl: providerUrl.trim() || undefined,
          amount: parsedAmount,
          currency,
          billingCycle,
          nextBillingDate,
          status,
          remindDaysBefore,
          notes: notes.trim() || undefined,
        },
        initial?.id
      );
      onClose();
    } catch {
      setError('Не удалось сохранить подписку.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-lg rounded-md border border-[#2A3140] bg-[#12151B]">
        <div className="flex items-center justify-between border-b border-[#222733] px-5 py-3.5">
          <h3 className="text-sm font-semibold text-[#EDF0F5]">
            {initial ? 'Редактировать подписку' : 'Новая подписка'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded p-1 text-[#8E96A4] hover:bg-[#181C24] hover:text-[#EDF0F5]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#8E96A4]">Название сервиса</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Netflix, Hetzner, Spotify"
                className="mt-1.5 h-9 w-full rounded border border-[#222733] bg-[#0B0D11] px-3 text-sm text-[#EDF0F5] outline-none focus:border-[#10B981]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#8E96A4]">Категория</label>
              <select
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="mt-1.5 h-9 w-full rounded border border-[#222733] bg-[#0B0D11] px-3 text-sm text-[#EDF0F5] outline-none focus:border-[#10B981]"
              >
                <option value="">Без категории</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-medium text-[#8E96A4]">Сумма</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="15.49"
                className="mt-1.5 h-9 w-full rounded border border-[#222733] bg-[#0B0D11] px-3 font-mono text-sm text-[#EDF0F5] outline-none focus:border-[#10B981]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#8E96A4]">Валюта</label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="mt-1.5 h-9 w-full rounded border border-[#222733] bg-[#0B0D11] px-3 font-mono text-sm text-[#EDF0F5] outline-none focus:border-[#10B981]"
              >
                <option value="USD">USD</option>
                <option value="EUR">EUR</option>
                <option value="KZT">KZT</option>
                <option value="RUB">RUB</option>
                <option value="GBP">GBP</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#8E96A4]">Период</label>
              <select
                value={billingCycle}
                onChange={(e) => setBillingCycle(e.target.value as BillingCycle)}
                className="mt-1.5 h-9 w-full rounded border border-[#222733] bg-[#0B0D11] px-2.5 text-sm text-[#EDF0F5] outline-none focus:border-[#10B981]"
              >
                <option value="WEEKLY">Неделя</option>
                <option value="MONTHLY">Месяц</option>
                <option value="QUARTERLY">Квартал</option>
                <option value="YEARLY">Год</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-[#8E96A4]">Дата списания</label>
              <input
                type="date"
                required
                value={nextBillingDate}
                onChange={(e) => setNextBillingDate(e.target.value)}
                className="mt-1.5 h-9 w-full rounded border border-[#222733] bg-[#0B0D11] px-3 font-mono text-xs text-[#EDF0F5] outline-none focus:border-[#10B981]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#8E96A4]">Напомнить за (дней)</label>
              <input
                type="number"
                min={0}
                max={30}
                value={remindDaysBefore}
                onChange={(e) => setRemindDaysBefore(Number(e.target.value))}
                className="mt-1.5 h-9 w-full rounded border border-[#222733] bg-[#0B0D11] px-3 font-mono text-sm text-[#EDF0F5] outline-none focus:border-[#10B981]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#8E96A4]">Статус</label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SubscriptionStatus)}
                className="mt-1.5 h-9 w-full rounded border border-[#222733] bg-[#0B0D11] px-3 text-sm text-[#EDF0F5] outline-none focus:border-[#10B981]"
              >
                <option value="ACTIVE">Активна</option>
                <option value="PAUSED">Пауза</option>
                <option value="CANCELLED">Отменена</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#8E96A4]">Заметка (необязательно)</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Тариф, привязанная карта или условие отмены"
              className="mt-1.5 h-9 w-full rounded border border-[#222733] bg-[#0B0D11] px-3 text-sm text-[#EDF0F5] outline-none focus:border-[#10B981]"
            />
          </div>

          {error && <p className="text-xs text-[#EF4444]">{error}</p>}

          <div className="flex items-center justify-end gap-2.5 border-t border-[#222733] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="h-9 rounded border border-[#222733] bg-[#0B0D11] px-4 text-xs font-medium text-[#8E96A4] hover:text-[#EDF0F5]"
            >
              Отмена
            </button>
            <button
              type="submit"
              disabled={saving}
              className="flex h-9 items-center gap-1.5 rounded bg-[#10B981] px-4 text-xs font-semibold text-[#07140E] hover:bg-[#0EA572] disabled:opacity-60"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              {initial ? 'Сохранить' : 'Добавить'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
