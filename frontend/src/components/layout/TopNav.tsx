import { Link, useLocation } from 'react-router-dom';
import { LogOut, Plus, Settings, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';

interface TopNavProps {
  currency: string;
  onCurrencyChange: (currency: string) => void;
  onAddSubscription?: () => void;
}

const CURRENCIES = ['USD', 'EUR', 'KZT', 'RUB', 'GBP'];

export function TopNav({ currency, onCurrencyChange, onAddSubscription }: TopNavProps) {
  const { user, logout } = useAuth();
  const location = useLocation();

  return (
    <header className="border-b border-[#222733] bg-[#0B0D11]">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link to="/dashboard" className="flex items-center gap-2.5 text-[#EDF0F5]">
            <span className="flex h-6 w-6 items-center justify-center rounded border border-[#2A3140] bg-[#12151B] font-mono text-xs font-semibold text-[#10B981]">
              SP
            </span>
            <span className="text-sm font-semibold tracking-tight">SubPulse</span>
          </Link>

          <nav className="hidden items-center gap-1 sm:flex">
            <Link
              to="/dashboard"
              className={`flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                location.pathname === '/dashboard'
                  ? 'bg-[#181C24] text-[#EDF0F5]'
                  : 'text-[#8E96A4] hover:text-[#EDF0F5]'
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Обзор
            </Link>
            <Link
              to="/settings"
              className={`flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                location.pathname === '/settings'
                  ? 'bg-[#181C24] text-[#EDF0F5]'
                  : 'text-[#8E96A4] hover:text-[#EDF0F5]'
              }`}
            >
              <Settings className="h-3.5 w-3.5" />
              Настройки
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {user?.demo && (
            <span className="hidden rounded border border-[#2E3545] bg-[#12151B] px-2 py-0.5 font-mono text-[11px] text-[#8E96A4] md:inline-block">
              DEMO SESSION
            </span>
          )}

          <select
            aria-label="Валюта аналитики"
            value={currency}
            onChange={(e) => onCurrencyChange(e.target.value)}
            className="h-8 rounded border border-[#222733] bg-[#12151B] px-2 font-mono text-xs text-[#EDF0F5] outline-none focus:border-[#10B981]"
          >
            {CURRENCIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          {onAddSubscription && (
            <button
              type="button"
              onClick={onAddSubscription}
              className="flex h-8 items-center gap-1.5 rounded bg-[#10B981] px-3 text-xs font-semibold text-[#07140E] transition-colors hover:bg-[#0EA572]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Добавить подписку</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void logout()}
            title="Выйти"
            className="flex h-8 items-center gap-1.5 rounded border border-[#222733] bg-[#12151B] px-2.5 text-xs text-[#8E96A4] transition-colors hover:border-[#2E3545] hover:text-[#EDF0F5]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Выход</span>
          </button>
        </div>
      </div>
    </header>
  );
}
