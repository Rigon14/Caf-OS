import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { authApi } from '@/api/endpoints';
import Button from '@/components/ui/Button';
import { useUIStore } from '@/stores/uiStore';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [pin, setPin] = useState('');
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);
  const addToast = useUIStore((s) => s.addToast);
  const navigate = useNavigate();

  const quickUsers = [
    { name: 'Manager', email: 'manager@cafeos.com', pin: '1234' },
    { name: 'Waiter', email: 'waiter1@cafeos.com', pin: '1111' },
    { name: 'Barista', email: 'barista1@cafeos.com', pin: '2222' },
    { name: 'Cashier', email: 'cashier@cafeos.com', pin: '3333' },
  ];

  async function handleLogin(loginEmail: string, loginPin: string) {
    setLoading(true);
    try {
      const { data } = await authApi.login(loginEmail, loginPin);
      login(data.data.user, data.data.tokens.accessToken, data.data.tokens.refreshToken);
      addToast({ type: 'success', message: `Welcome, ${data.data.user.name}!` });
      navigate('/');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Login failed';
      addToast({ type: 'error', message: msg });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-screen items-center justify-center bg-primary">
      <div className="animate-fade-in w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-accent text-2xl font-bold text-white shadow-lg">
            C
          </div>
          <h1 className="text-2xl font-bold text-primary">CaféOS</h1>
          <p className="mt-1 text-sm text-text-muted">Point of Sale & Order Management</p>
        </div>

        {/* Form */}
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="staff@cafeos.com"
              className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-text">PIN Code</label>
            <input
              type="password"
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              placeholder="••••••"
              maxLength={6}
              className="w-full rounded-xl border border-border bg-surface px-4 py-2.5 text-sm tracking-[0.3em] outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20"
              onKeyDown={(e) => e.key === 'Enter' && email && pin && handleLogin(email, pin)}
            />
          </div>
          <Button
            onClick={() => handleLogin(email, pin)}
            loading={loading}
            disabled={!email || !pin}
            className="w-full"
            size="lg"
          >
            Sign In
          </Button>
        </div>

        {/* Quick login */}
        <div className="mt-6 border-t border-border pt-5">
          <p className="mb-3 text-center text-xs font-medium text-text-muted uppercase tracking-wide">Quick Login (Dev)</p>
          <div className="grid grid-cols-2 gap-2">
            {quickUsers.map((u) => (
              <button
                key={u.email}
                onClick={() => handleLogin(u.email, u.pin)}
                className="rounded-xl border border-border bg-surface px-3 py-2 text-sm font-medium text-text transition hover:bg-surface-dark hover:border-accent/30"
              >
                {u.name}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
