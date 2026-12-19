import React, { useId, useState } from 'react';
import { errorMessage } from './authMessages';

// Shared pieces for the login screens. styles.css wins over Tailwind on bare elements
// (see dashboard.css), so spacing uses flex gaps and link colours sit on the parent.

export function Screen({ title, children }) {
  return (
    <main className="flex min-h-screen flex-col items-center bg-stone-50 px-4 py-10 sm:justify-center">
      <div className="flex w-full max-w-md flex-col gap-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">Village Unhu</p>
          <h1 className="text-3xl font-semibold text-stone-900">{title}</h1>
        </div>
        {children}
      </div>
    </main>
  );
}

export function Loading() {
  return <p role="status" className="p-8 text-center text-stone-700">Loading…</p>;
}

export function Button({ busy = false, type = 'button', children, ...props }) {
  return (
    <button
      type={type}
      disabled={busy}
      className="min-h-12 w-full [font-family:inherit] cursor-pointer rounded-xl border-0 bg-emerald-800 px-5 py-3 text-lg font-semibold text-white hover:bg-emerald-900 disabled:cursor-wait disabled:opacity-60"
      {...props}
    >
      {busy ? 'Please wait…' : children}
    </button>
  );
}

export function Notice({ tone = 'info', children }) {
  const colours = tone === 'error' ? 'border-red-300 bg-red-50 text-red-900' : 'border-emerald-300 bg-emerald-50 text-emerald-950';
  return <p role={tone === 'error' ? 'alert' : 'status'} className={`rounded-xl border px-4 py-3 ${colours}`}>{children}</p>;
}

export function TextLink({ children }) {
  return <p className="text-center text-emerald-800 [&_a]:inline-block [&_a]:py-3 [&_a]:font-semibold">{children}</p>;
}

export function Field({ label, hint, ...props }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id}>{label}</label>
      <input id={id} aria-describedby={hint ? `${id}-hint` : undefined} required {...props} />
      {hint && <p id={`${id}-hint`} className="text-sm text-stone-600">{hint}</p>}
    </div>
  );
}

export function PasswordField(props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <Field type={visible ? 'text' : 'password'} autoCapitalize="none" autoCorrect="off" spellCheck={false} {...props} />
      <button
        type="button"
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
        className="min-h-11 cursor-pointer text-base [font-family:inherit] self-start border-0 bg-transparent px-1 font-semibold text-emerald-800 underline"
      >
        {visible ? 'Hide password' : 'Show password'}
      </button>
    </div>
  );
}

// Runs one request at a time and keeps its error message.
export function useSubmit(action) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    setError('');
    setBusy(true);
    try {
      await action(event.currentTarget ? new FormData(event.currentTarget) : null);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, setError, submit };
}
