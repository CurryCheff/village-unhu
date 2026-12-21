import React, { useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { errorMessage } from './authMessages';
import Icon from './icons';

// Shared pieces for the dashboard screens, matching the mockup's sign-in page.

// A centred card, for every screen outside the sidebar layout.
export function Screen({ title, intro, children }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12 sm:px-6">
      <div className="flex w-full max-w-110 flex-col gap-5 rounded-24 border border-line bg-surface p-6 sm:p-10">
        <div className="flex items-center gap-3">
          <span className="flex text-primary"><Icon name="leaf" size={36} /></span>
          <span className="font-serif text-28 font-semibold">Village Unhu</span>
        </div>
        <div className="flex flex-col gap-2">
          <h1 className="font-serif text-32 font-medium">{title}</h1>
          {intro && <p className="text-16 leading-normal text-muted wrap-anywhere">{intro}</p>}
        </div>
        {children}
      </div>
    </main>
  );
}

export function Loading() {
  return <p role="status" className="p-12 text-center text-16 text-muted">Loading…</p>;
}

export function Button({ busy = false, type = 'button', children, ...props }) {
  return (
    <button
      type={type}
      disabled={busy}
      className="press min-h-13 w-full cursor-pointer rounded-14 border-0 bg-primary px-7 font-sans text-17 font-semibold text-surface hover:bg-primary-dark active:bg-primary-press disabled:cursor-wait disabled:opacity-60"
      {...props}
    >
      {busy ? 'Please wait…' : children}
    </button>
  );
}

const ghost = 'press inline-flex min-h-11 cursor-pointer items-center self-start rounded-10 border-0 bg-transparent px-3 font-sans text-15 font-semibold text-primary-dark no-underline hover:bg-ghost-hover active:bg-accent';

export function GhostLink({ to, children }) {
  return <Link to={to} className={ghost}>{children}</Link>;
}

const notices = {
  success: { icon: 'check', box: 'border-accent-line bg-accent text-primary-dark', text: 'text-ink-soft' },
  neutral: { icon: 'info', box: 'border-line-strong bg-neutral-tint text-neutral', text: 'text-ink-soft' },
  error: { icon: 'alert', box: 'border-danger-line bg-danger-tint text-danger', text: 'text-danger-ink' },
};

export function Notice({ tone = 'success', children }) {
  const { icon, box, text } = notices[tone];
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`enter flex items-start gap-3.5 rounded-16 border px-5.5 py-4.5 ${box}`}>
      <Icon name={icon} size={24} />
      <p className={`text-15 leading-normal wrap-anywhere ${text}`}>{children}</p>
    </div>
  );
}

export function Field({ label, hint, ...props }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-15 font-semibold">{label}</label>
      <input
        id={id}
        aria-describedby={hint ? `${id}-hint` : undefined}
        required
        className="min-h-12.5 w-full rounded-12 border border-field bg-surface px-3.5 py-0 font-sans text-16 text-ink"
        {...props}
      />
      {hint && <p id={`${id}-hint`} className="text-15 leading-normal text-muted">{hint}</p>}
    </div>
  );
}

export function PasswordField(props) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="flex flex-col gap-1">
      <Field type={visible ? 'text' : 'password'} autoCapitalize="none" autoCorrect="off" spellCheck={false} {...props} />
      <button type="button" aria-pressed={visible} onClick={() => setVisible(!visible)} className={ghost}>
        {visible ? 'Hide password' : 'Show password'}
      </button>
    </div>
  );
}

// Runs one request at a time and keeps its error message.
export function useSubmit(action) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const running = useRef(false);

  async function submit(event) {
    event.preventDefault();
    if (running.current) return;
    running.current = true;
    setError('');
    setBusy(true);
    try {
      await action(event.currentTarget ? new FormData(event.currentTarget) : null);
    } catch (failure) {
      setError(errorMessage(failure));
    } finally {
      running.current = false;
      setBusy(false);
    }
  }

  return { busy, error, setError, submit };
}
