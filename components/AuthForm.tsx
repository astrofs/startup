'use client';

import { FormEvent, useMemo, useState } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase-client';
import { isEduEmail } from '@/lib/auth';

type Mode = 'signin' | 'signup';

export default function AuthForm() {
  const supabase = useMemo(() => getSupabaseBrowserClient(), []);
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [status, setStatus] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function syncProfile() {
    const response = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name })
    });

    if (!response.ok) {
      const payload = await response.json();
      throw new Error(payload.error || 'Could not save profile.');
    }
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus(null);

    if (!isEduEmail(email)) {
      setStatus('Only .edu email addresses are allowed.');
      return;
    }

    setLoading(true);

    try {
      if (mode === 'signup') {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: name } }
        });
        if (error) throw error;

        setStatus('Account created. Verify your email, then sign in.');
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;

        await syncProfile();

        setStatus('Signed in successfully. Redirecting...');
        window.location.href = '/dashboard';
      }
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Unexpected error.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full max-w-md rounded-xl border bg-white p-6 shadow-sm">
      <h1 className="mb-1 text-2xl font-semibold">ClassOS</h1>
      <p className="mb-6 text-sm text-slate-600">Collaborate with your classmates using AI.</p>

      <form className="space-y-4" onSubmit={onSubmit}>
        {mode === 'signup' && (
          <div>
            <label className="mb-1 block text-sm font-medium">Full name</label>
            <input
              className="w-full rounded-md border px-3 py-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
        )}

        <div>
          <label className="mb-1 block text-sm font-medium">.edu email</label>
          <input
            className="w-full rounded-md border px-3 py-2"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Password</label>
          <input
            className="w-full rounded-md border px-3 py-2"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button
          className="w-full rounded-md bg-slate-900 px-4 py-2 font-medium text-white disabled:opacity-70"
          type="submit"
          disabled={loading}
        >
          {loading ? 'Please wait...' : mode === 'signup' ? 'Create account' : 'Sign in'}
        </button>
      </form>

      <button
        className="mt-4 text-sm text-blue-700"
        onClick={() => setMode(mode === 'signup' ? 'signin' : 'signup')}
      >
        {mode === 'signup' ? 'Already have an account? Sign in' : 'New user? Create an account'}
      </button>

      {status && <p className="mt-4 text-sm text-slate-700">{status}</p>}
    </div>
  );
}
