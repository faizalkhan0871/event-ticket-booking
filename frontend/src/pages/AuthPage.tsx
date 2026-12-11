import { useState, type FormEvent } from 'react';
import { Link, Navigate } from 'react-router';
import { useAuth } from '../auth/AuthContext';
import { Field } from '../components/Field';
import { ErrorNotice } from '../components/Notice';

const COPY = {
  login: { title: 'Log in', action: 'Log in', other: '/register', prompt: 'New here?', link: 'Create an account' },
  register: { title: 'Create your account', action: 'Create account', other: '/login', prompt: 'Already registered?', link: 'Log in instead' },
} as const;

export function AuthPage({ mode }: { mode: keyof typeof COPY }) {
  const { user, signIn } = useAuth();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const copy = COPY[mode];

  if (user) return <Navigate to="/" replace />;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn(mode, Object.fromEntries(new FormData(event.currentTarget)));
    } catch (cause) {
      setError((cause as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto grid max-w-4xl overflow-hidden rounded-2xl bg-white shadow-xl md:grid-cols-2">
      <aside className="flex flex-col justify-end gap-3 bg-ink p-8 text-white md:p-10">
        <p className="font-display text-4xl leading-tight font-extrabold md:text-5xl">Your seat is waiting.</p>
        <p className="text-white/80">Find a show, pick your tickets and keep every booking in one place.</p>
      </aside>
      <div className="p-8 md:p-10">
        <h1 className="text-3xl">{copy.title}</h1>
        <form key={mode} onSubmit={submit} className="mt-6 grid gap-4">
          {mode === 'register' && <Field label="Name" name="name" autoComplete="name" required />}
          <Field label="Email" name="email" type="email" autoComplete="email" required />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            minLength={mode === 'register' ? 8 : undefined}
            required
          />
          <ErrorNotice message={error} />
          <button type="submit" className="btn" disabled={busy}>
            {copy.action}
          </button>
        </form>
        <p className="mt-6 text-ink-soft">
          {copy.prompt}{' '}
          <Link to={copy.other} className="font-semibold text-ink underline" onClick={() => setError('')}>
            {copy.link}
          </Link>
        </p>
      </div>
    </div>
  );
}
