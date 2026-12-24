'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';
import { adminFetch } from '@/lib/adminClient';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [totpCode, setTotpCode] = useState('');
  const [needs2fa, setNeeds2fa] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);

    const res = await adminFetch<{ requires2fa?: boolean; user?: unknown }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, ...(needs2fa ? { totpCode } : {}) }),
    });

    if (!res.ok) {
      setError(res.error || 'Authentication failed');
      setLoading(false);
      return;
    }

    if (res.data?.requires2fa) {
      setNeeds2fa(true);
      setLoading(false);
      return;
    }

    router.replace('/admin');
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-5 rounded-xl border border-slate-200 bg-white p-8 shadow-sm"
      >
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-sky-700">CMS Admin</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Sign In</h1>
        </div>

        {error && <div className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">{error}</div>}

        <div>
          <label className="block text-sm font-medium text-slate-700">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={needs2fa}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700">Password</label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={needs2fa}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        {needs2fa && (
          <div>
            <label className="block text-sm font-medium text-slate-700">
              Authenticator 2FA / Recovery Code
            </label>
            <input
              type="text"
              required
              autoFocus
              value={totpCode}
              onChange={(e) => setTotpCode(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 font-mono text-sm"
            />
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
        >
          {loading ? 'Signing in...' : needs2fa ? 'Verify 2FA' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
