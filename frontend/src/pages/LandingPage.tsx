import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

const PREVIEW_ROWS = [
  { name: 'Hetzner Cloud VPS', category: 'AI & Servers', cycle: 'Ежемесячно', due: 'Через 1 дн.', amount: '14.90 EUR' },
  { name: 'Netflix 4K', category: 'Streaming', cycle: 'Ежемесячно', due: 'Через 2 дн.', amount: '15.49 USD' },
  { name: 'Яндекс Плюс', category: 'Streaming', cycle: 'Ежемесячно', due: 'Через 4 дн.', amount: '399 RUB' },
  { name: 'ChatGPT Plus', category: 'AI & Servers', cycle: 'Ежемесячно', due: 'Через 5 дн.', amount: '20.00 USD' },
  { name: 'Invictus Fitness', category: 'Fitness', cycle: 'Ежемесячно', due: 'Через 12 дн.', amount: '25 000 KZT' },
  { name: 'JetBrains All Products', category: 'Productivity', cycle: 'Ежегодно', due: 'Через 4 мес.', amount: '289.00 USD' },
];

export function LandingPage() {
  const { loginAsDemo } = useAuth();
  const navigate = useNavigate();
  const [startingDemo, setStartingDemo] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDemo = async () => {
    setStartingDemo(true);
    setError(null);
    try {
      await loginAsDemo();
      navigate('/dashboard');
    } catch {
      setError('Не удалось запустить демо-сессию. Проверьте, что бэкенд запущен.');
    } finally {
      setStartingDemo(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0D11] text-[#EDF0F5]">
      <header className="border-b border-[#222733]">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded border border-[#2A3140] bg-[#12151B] font-mono text-xs font-semibold text-[#10B981]">
              SP
            </span>
            <span className="text-sm font-semibold tracking-tight">SubPulse</span>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/auth"
              className="text-xs font-medium text-[#8E96A4] transition-colors hover:text-[#EDF0F5]"
            >
              Войти
            </Link>
            <button
              type="button"
              onClick={handleDemo}
              disabled={startingDemo}
              className="flex h-8 items-center gap-1.5 rounded bg-[#10B981] px-3 text-xs font-semibold text-[#07140E] transition-colors hover:bg-[#0EA572] disabled:opacity-60"
            >
              {startingDemo ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              Демо-вход
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 py-14 sm:px-6 lg:py-20">
        <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-wider text-[#8E96A4]">
              Учёт регулярных списаний
            </p>
            <h1 className="mt-4 text-3xl font-semibold leading-tight tracking-tight text-[#EDF0F5] sm:text-4xl">
              Контроль подписок в разных валютах и напоминания до списания
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-[#8E96A4]">
              Собирает все регулярные расходы в USD, EUR, KZT и RUB в единый реестр, пересчитывает
              бюджет по актуальным курсам из Redis и предупреждает в Telegram за два дня до оплаты.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleDemo}
                disabled={startingDemo}
                className="flex h-10 items-center gap-2 rounded bg-[#10B981] px-4 text-sm font-semibold text-[#07140E] transition-colors hover:bg-[#0EA572] disabled:opacity-60"
              >
                {startingDemo ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowRight className="h-4 w-4" />
                )}
                Открыть живое демо в 1 клик
              </button>

              <Link
                to="/auth"
                className="flex h-10 items-center rounded border border-[#222733] bg-[#12151B] px-4 text-sm font-medium text-[#EDF0F5] transition-colors hover:border-[#2E3545] hover:bg-[#181C24]"
              >
                Войти по email
              </Link>
            </div>

            {error && (
              <p className="mt-3 text-xs text-[#EF4444]">{error}</p>
            )}

            <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-[#222733] pt-6">
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#5B6370]">
                  Демо-доступ
                </dt>
                <dd className="mt-1 text-xs text-[#8E96A4]">
                  Изолированный аккаунт с реальными данными без регистрации
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-[#5B6370]">
                  Стек бэкенда
                </dt>
                <dd className="mt-1 text-xs text-[#8E96A4]">
                  Spring Boot, PostgreSQL, Redis, JWT cookies, Telegram API
                </dd>
              </div>
            </dl>
          </div>

          <div className="lg:col-span-7">
            <div className="rounded-md border border-[#222733] bg-[#12151B]">
              <div className="flex items-center justify-between border-b border-[#222733] px-4 py-3">
                <div>
                  <div className="text-xs font-medium text-[#EDF0F5]">Реестр активных подписок</div>
                  <div className="font-mono text-[11px] text-[#5B6370]">
                    Пример предзаполненного демо-профиля
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-mono text-[11px] text-[#5B6370]">В пересчёте на USD</div>
                  <div className="font-mono text-sm font-semibold tabular-nums text-[#10B981]">
                    $148.39 / мес
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#222733] bg-[#151921] font-mono text-[11px] uppercase text-[#5B6370]">
                      <th className="px-4 py-2.5 font-medium">Сервис</th>
                      <th className="px-4 py-2.5 font-medium">Категория</th>
                      <th className="px-4 py-2.5 font-medium">Списание</th>
                      <th className="px-4 py-2.5 text-right font-medium">Сумма</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1D222D]">
                    {PREVIEW_ROWS.map((row) => (
                      <tr key={row.name} className="hover:bg-[#161A22]">
                        <td className="px-4 py-2.5 font-medium text-[#EDF0F5]">{row.name}</td>
                        <td className="px-4 py-2.5 text-[#8E96A4]">{row.category}</td>
                        <td className="px-4 py-2.5 font-mono text-[11px] text-[#8E96A4]">{row.due}</td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums text-[#EDF0F5]">
                          {row.amount}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
