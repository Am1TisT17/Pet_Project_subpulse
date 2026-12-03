import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { authApi } from '@/api/auth.api';
import { useAuth } from '@/hooks/useAuth';

export function AuthPage() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [preferredCurrency, setPreferredCurrency] = useState('USD');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { setUser, loginAsDemo } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const user =
        mode === 'login'
          ? await authApi.login(email, password)
          : await authApi.register({ email, password, fullName, preferredCurrency });
      setUser(user);
      navigate('/dashboard');
    } catch (err: unknown) {
      const detail =
        (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail;
      setError(detail || 'Проверьте введённые данные и попробуйте снова.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemo = async () => {
    setSubmitting(true);
    setError(null);
    try {
      await loginAsDemo();
      navigate('/dashboard');
    } catch {
      setError('Не удалось запустить демо-аккаунт.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#0B0D11] text-[#EDF0F5]">
      <header className="border-b border-[#222733]">
        <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-6 w-6 items-center justify-center rounded border border-[#2A3140] bg-[#12151B] font-mono text-xs font-semibold text-[#10B981]">
              SP
            </span>
            <span className="text-sm font-semibold tracking-tight">SubPulse</span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-md border border-[#222733] bg-[#12151B] p-6">
          <div className="grid grid-cols-2 rounded border border-[#222733] bg-[#0B0D11] p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`rounded py-1.5 text-xs font-medium transition-colors ${
                mode === 'login' ? 'bg-[#181C24] text-[#EDF0F5]' : 'text-[#8E96A4]'
              }`}
            >
              Вход
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`rounded py-1.5 text-xs font-medium transition-colors ${
                mode === 'register' ? 'bg-[#181C24] text-[#EDF0F5]' : 'text-[#8E96A4]'
              }`}
            >
              Регистрация
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-[#8E96A4]">Имя</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ансар"
                  className="mt-1.5 h-9 w-full rounded border border-[#222733] bg-[#0B0D11] px-3 text-sm text-[#EDF0F5] outline-none focus:border-[#10B981]"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-[#8E96A4]">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 h-9 w-full rounded border border-[#222733] bg-[#0B0D11] px-3 text-sm text-[#EDF0F5] outline-none focus:border-[#10B981]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#8E96A4]">Пароль</label>
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Минимум 8 символов"
                className="mt-1.5 h-9 w-full rounded border border-[#222733] bg-[#0B0D11] px-3 text-sm text-[#EDF0F5] outline-none focus:border-[#10B981]"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-medium text-[#8E96A4]">Основная валюта</label>
                <select
                  value={preferredCurrency}
                  onChange={(e) => setPreferredCurrency(e.target.value)}
                  className="mt-1.5 h-9 w-full rounded border border-[#222733] bg-[#0B0D11] px-3 font-mono text-sm text-[#EDF0F5] outline-none focus:border-[#10B981]"
                >
                  <option value="USD">USD</option>
                  <option value="KZT">KZT</option>
                  <option value="EUR">EUR</option>
                  <option value="RUB">RUB</option>
                </select>
              </div>
            )}

            {error && <p className="text-xs text-[#EF4444]">{error}</p>}

            <button
              type="submit"
              disabled={submitting}
              className="flex h-9 w-full items-center justify-center gap-2 rounded bg-[#10B981] text-xs font-semibold text-[#07140E] transition-colors hover:bg-[#0EA572] disabled:opacity-60"
            >
              {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              {mode === 'login' ? 'Войти' : 'Создать аккаунт'}
            </button>
          </form>

          <div className="mt-5 border-t border-[#222733] pt-4">
            <button
              type="button"
              onClick={handleDemo}
              disabled={submitting}
              className="flex h-9 w-full items-center justify-center rounded border border-[#222733] bg-[#0B0D11] text-xs font-medium text-[#EDF0F5] transition-colors hover:border-[#2E3545] hover:bg-[#181C24] disabled:opacity-60"
            >
              Войти как демо-пользователь
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
