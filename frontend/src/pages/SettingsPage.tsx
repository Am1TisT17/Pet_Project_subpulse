import { useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Copy, ExternalLink, Loader2, Trash2 } from 'lucide-react';
import { TopNav } from '@/components/layout/TopNav';
import { authApi } from '@/api/auth.api';
import { analyticsApi, integrationsApi } from '@/api/analytics.api';
import { categoriesApi } from '@/api/subscriptions.api';
import { useAuth } from '@/hooks/useAuth';
import type { TelegramLinkResponse } from '@/types';

export function SettingsPage() {
  const { user, setUser, refreshUser } = useAuth();
  const queryClient = useQueryClient();

  const [currency, setCurrency] = useState(user?.preferredCurrency ?? 'USD');
  const [timezone, setTimezone] = useState(user?.timezone ?? 'Asia/Almaty');
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [prefsSaved, setPrefsSaved] = useState(false);

  const [tgLink, setTgLink] = useState<TelegramLinkResponse | null>(null);
  const [generatingLink, setGeneratingLink] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);
  const [testSent, setTestSent] = useState(false);
  const [copied, setCopied] = useState(false);

  const [catName, setCatName] = useState('');
  const [catColor, setCatColor] = useState('#10B981');
  const [catLimit, setCatLimit] = useState('');
  const [creatingCat, setCreatingCat] = useState(false);

  const categoriesQuery = useQuery({
    queryKey: ['categories'],
    queryFn: () => categoriesApi.list(),
  });

  const notificationsQuery = useQuery({
    queryKey: ['notifications'],
    queryFn: () => integrationsApi.listNotifications(),
  });

  const ratesQuery = useQuery({
    queryKey: ['fx-rates', currency],
    queryFn: () => analyticsApi.rates(currency),
  });

  const handleSavePrefs = async (e: FormEvent) => {
    e.preventDefault();
    setSavingPrefs(true);
    setPrefsSaved(false);
    try {
      const updated = await authApi.updatePreferences({ preferredCurrency: currency, timezone });
      setUser(updated);
      setPrefsSaved(true);
      await queryClient.invalidateQueries({ queryKey: ['analytics'] });
    } finally {
      setSavingPrefs(false);
    }
  };

  const handleGenerateTelegram = async () => {
    setGeneratingLink(true);
    try {
      const data = await integrationsApi.createTelegramLink();
      setTgLink(data);
    } finally {
      setGeneratingLink(false);
    }
  };

  const handleSendTest = async () => {
    setSendingTest(true);
    setTestSent(false);
    try {
      await integrationsApi.sendTestTelegram();
      setTestSent(true);
    } finally {
      setSendingTest(false);
    }
  };

  const handleCopyCommand = async () => {
    if (!tgLink) return;
    await navigator.clipboard.writeText(`/start ${tgLink.code}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreateCategory = async (e: FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setCreatingCat(true);
    try {
      await categoriesApi.create({
        name: catName.trim(),
        colorHex: catColor,
        icon: 'layers',
        monthlyBudgetLimit: catLimit ? Number(catLimit) : null,
      });
      setCatName('');
      setCatLimit('');
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
      await queryClient.invalidateQueries({ queryKey: ['analytics'] });
    } finally {
      setCreatingCat(false);
    }
  };

  const handleDeleteCategory = async (id: string) => {
    await categoriesApi.remove(id);
    await queryClient.invalidateQueries({ queryKey: ['categories'] });
    await queryClient.invalidateQueries({ queryKey: ['analytics'] });
  };

  return (
    <div className="min-h-screen bg-[#0B0D11] text-[#EDF0F5]">
      <TopNav currency={currency} onCurrencyChange={setCurrency} />

      <main className="mx-auto max-w-[1040px] space-y-6 px-4 py-6 sm:px-6">
        <div>
          <h1 className="text-lg font-semibold text-[#EDF0F5]">Настройки профиля и интеграций</h1>
          <p className="text-xs text-[#8E96A4]">{user?.email}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <section className="rounded-md border border-[#222733] bg-[#12151B] p-5">
            <h2 className="text-sm font-semibold text-[#EDF0F5]">Валюта и часовой пояс</h2>
            <form onSubmit={handleSavePrefs} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#8E96A4]">Валюта по умолчанию</label>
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
                <label className="block text-xs font-medium text-[#8E96A4]">Часовой пояс</label>
                <input
                  type="text"
                  value={timezone}
                  onChange={(e) => setTimezone(e.target.value)}
                  className="mt-1.5 h-9 w-full rounded border border-[#222733] bg-[#0B0D11] px-3 font-mono text-sm text-[#EDF0F5] outline-none focus:border-[#10B981]"
                />
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={savingPrefs}
                  className="flex h-9 items-center gap-1.5 rounded bg-[#10B981] px-4 text-xs font-semibold text-[#07140E] hover:bg-[#0EA572] disabled:opacity-60"
                >
                  {savingPrefs ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  Сохранить
                </button>
                {prefsSaved && <span className="text-xs text-[#10B981]">Сохранено</span>}
              </div>
            </form>

            {ratesQuery.data && (
              <div className="mt-6 border-t border-[#222733] pt-4">
                <div className="font-mono text-[11px] uppercase text-[#5B6370]">
                  Курсы из Redis (база {ratesQuery.data.base})
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-xs">
                  {Object.entries(ratesQuery.data.rates).map(([code, rate]) => (
                    <div
                      key={code}
                      className="flex items-center justify-between rounded border border-[#1D222D] bg-[#0B0D11] px-2.5 py-1.5"
                    >
                      <span className="text-[#8E96A4]">{code}</span>
                      <span className="tabular-nums text-[#EDF0F5]">{Number(rate).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          <section className="rounded-md border border-[#222733] bg-[#12151B] p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-[#EDF0F5]">Уведомления в Telegram</h2>
              <span
                className={`rounded border px-2 py-0.5 font-mono text-[11px] ${
                  user?.telegramLinked
                    ? 'border-[#10B981]/40 bg-[#10B981]/10 text-[#10B981]'
                    : 'border-[#2E3545] bg-[#0B0D11] text-[#8E96A4]'
                }`}
              >
                {user?.telegramLinked ? 'ПОДКЛЮЧЕН' : 'НЕ ПОДКЛЮЧЕН'}
              </span>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-[#8E96A4]">
              Бот отправляет напоминания ежедневно в 09:00, когда до списания остаётся выбранное
              число дней. Одноразовый код привязки действует 10 минут.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={handleGenerateTelegram}
                disabled={generatingLink}
                className="flex h-9 items-center gap-1.5 rounded bg-[#10B981] px-4 text-xs font-semibold text-[#07140E] hover:bg-[#0EA572] disabled:opacity-60"
              >
                {generatingLink ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                Сгенерировать код привязки
              </button>

              <button
                type="button"
                onClick={() => void refreshUser()}
                className="h-9 rounded border border-[#222733] bg-[#0B0D11] px-3 text-xs text-[#8E96A4] hover:text-[#EDF0F5]"
              >
                Обновить статус
              </button>

              {user?.telegramLinked && (
                <button
                  type="button"
                  onClick={handleSendTest}
                  disabled={sendingTest}
                  className="flex h-9 items-center gap-1.5 rounded border border-[#2A3140] bg-[#181C24] px-3 text-xs font-medium text-[#EDF0F5] hover:border-[#10B981] disabled:opacity-60"
                >
                  {sendingTest ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  {testSent ? 'Отправлено' : 'Тестовое сообщение'}
                </button>
              )}
            </div>

            {tgLink && (
              <div className="mt-4 space-y-3 rounded border border-[#222733] bg-[#0B0D11] p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <code className="font-mono text-xs text-[#EDF0F5]">/start {tgLink.code}</code>
                  <button
                    type="button"
                    onClick={handleCopyCommand}
                    className="flex items-center gap-1 rounded border border-[#222733] px-2 py-1 text-[11px] text-[#8E96A4] hover:text-[#EDF0F5]"
                  >
                    <Copy className="h-3 w-3" />
                    {copied ? 'Скопировано' : 'Копировать'}
                  </button>
                </div>

                {tgLink.linkUrl ? (
                  <a
                    href={tgLink.linkUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#10B981] hover:underline"
                  >
                    Открыть бота @{tgLink.botUsername}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                ) : (
                  <p className="text-[11px] text-[#8E96A4]">
                    Укажите TELEGRAM_BOT_USERNAME в файле .env, чтобы сформировать прямую ссылку на бота.
                  </p>
                )}
              </div>
            )}
          </section>
        </div>

        <section className="rounded-md border border-[#222733] bg-[#12151B] p-5">
          <h2 className="text-sm font-semibold text-[#EDF0F5]">Категории и месячные лимиты</h2>

          <form onSubmit={handleCreateCategory} className="mt-4 flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs text-[#8E96A4]">Название</label>
              <input
                type="text"
                required
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="Cloud & DevOps"
                className="mt-1 h-9 w-48 rounded border border-[#222733] bg-[#0B0D11] px-3 text-xs text-[#EDF0F5] outline-none focus:border-[#10B981]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#8E96A4]">Лимит в мес.</label>
              <input
                type="number"
                step="1"
                min="0"
                value={catLimit}
                onChange={(e) => setCatLimit(e.target.value)}
                placeholder="50"
                className="mt-1 h-9 w-32 rounded border border-[#222733] bg-[#0B0D11] px-3 font-mono text-xs text-[#EDF0F5] outline-none focus:border-[#10B981]"
              />
            </div>

            <div>
              <label className="block text-xs text-[#8E96A4]">Цвет</label>
              <input
                type="color"
                value={catColor}
                onChange={(e) => setCatColor(e.target.value)}
                className="mt-1 h-9 w-12 cursor-pointer rounded border border-[#222733] bg-[#0B0D11] p-1"
              />
            </div>

            <button
              type="submit"
              disabled={creatingCat}
              className="h-9 rounded bg-[#181C24] px-4 text-xs font-medium text-[#EDF0F5] border border-[#2A3140] hover:border-[#10B981]"
            >
              Добавить категорию
            </button>
          </form>

          <div className="mt-4 divide-y divide-[#1D222D] border-t border-[#222733]">
            {(categoriesQuery.data ?? []).map((cat) => (
              <div key={cat.id} className="flex items-center justify-between py-2.5 text-xs">
                <div className="flex items-center gap-2.5">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cat.colorHex }} />
                  <span className="font-medium text-[#EDF0F5]">{cat.name}</span>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-[#8E96A4]">
                    {cat.monthlyBudgetLimit !== null ? `Лимит: ${cat.monthlyBudgetLimit}` : 'Без лимита'}
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleDeleteCategory(cat.id)}
                    className="rounded p-1 text-[#8E96A4] hover:text-[#EF4444]"
                    title="Удалить категорию"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-md border border-[#222733] bg-[#12151B] p-5">
          <h2 className="text-sm font-semibold text-[#EDF0F5]">Журнал отправленных уведомлений</h2>
          {(notificationsQuery.data ?? []).length === 0 ? (
            <p className="mt-3 text-xs text-[#8E96A4]">Уведомлений пока не отправлялось.</p>
          ) : (
            <div className="mt-3 divide-y divide-[#1D222D]">
              {(notificationsQuery.data ?? []).map((item) => (
                <div key={item.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <div className="font-medium text-[#EDF0F5]">{item.subscriptionName}</div>
                    <div className="text-[#8E96A4]">{item.message}</div>
                  </div>
                  <div className="text-right font-mono text-[11px]">
                    <div className={item.status === 'SENT' ? 'text-[#10B981]' : 'text-[#EF4444]'}>
                      {item.status}
                    </div>
                    <div className="text-[#5B6370]">{item.billingDate}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
