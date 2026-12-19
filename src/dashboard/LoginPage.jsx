import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { signIn } from '../data/auth';
import { useAuth } from './AuthProvider';
import { Button, Field, Loading, Notice, PasswordField, Screen, TextLink, useSubmit } from './ui';

export default function LoginPage() {
  const { session, sessionLoading, sessionEnded } = useAuth();
  const location = useLocation();
  const { busy, error, submit } = useSubmit((form) => signIn(form.get('email').trim(), form.get('password')));

  if (sessionLoading) return <Loading />;
  if (session) return <Navigate to={location.state?.from ?? '/dashboard'} replace />;

  return (
    <Screen title="Log in">
      {sessionEnded && !error && <Notice>You’ve been logged out to keep your account safe. Please log in again.</Notice>}
      {error && <Notice tone="error">{error}</Notice>}
      <form onSubmit={submit} className="flex flex-col gap-5">
        <Field label="Email" name="email" type="email" autoComplete="username" />
        <PasswordField label="Password" name="password" autoComplete="current-password" />
        <Button type="submit" busy={busy}>Log in</Button>
      </form>
      <TextLink><Link to="/forgot-password">Forgot your password?</Link></TextLink>
    </Screen>
  );
}
