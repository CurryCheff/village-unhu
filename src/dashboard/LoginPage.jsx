import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { signIn } from '../data/auth';
import { useAuth } from './AuthProvider';
import { Button, Field, GhostLink, Loading, Notice, PasswordField, Screen, useSubmit } from './ui';

export default function LoginPage() {
  const { session, sessionLoading, sessionEnded } = useAuth();
  const location = useLocation();
  const { busy, error, submit } = useSubmit((form) => signIn(form.get('email').trim(), form.get('password')));

  if (sessionLoading) return <Loading />;
  if (session) return <Navigate to={location.state?.from ?? '/dashboard'} replace />;

  return (
    <Screen title="Welcome back" intro="Sign in to look after the Village Unhu website.">
      {sessionEnded && !error && <Notice tone="neutral">You’ve been signed out to keep your account safe. Please sign in again.</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      <form onSubmit={submit} className="flex flex-col gap-5">
        <Field label="Email" name="email" type="email" autoComplete="username" placeholder="you@example.com" />
        <PasswordField label="Password" name="password" autoComplete="current-password" placeholder="Your password" />
        <Button type="submit" busy={busy}>Sign in</Button>
      </form>
      <GhostLink to="/forgot-password">Forgot password?</GhostLink>
    </Screen>
  );
}
