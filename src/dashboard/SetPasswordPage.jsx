import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { linkFailed, setPassword } from '../data/auth';
import { useAuth } from './AuthProvider';
import { isStrongPassword, PASSWORD_RULE } from './authMessages';
import { Button, Loading, Notice, PasswordField, Screen, TextLink, useSubmit } from './ui';

// Where invite and reset emails land. Opening the link logs the person in, so all that is left
// is choosing a password.
export default function SetPasswordPage() {
  const { session, sessionLoading } = useAuth();
  const navigate = useNavigate();
  const { busy, error, setError, submit } = useSubmit(async (form) => {
    const password = form.get('password');
    if (!isStrongPassword(password)) {
      setError(`Please choose a stronger password. ${PASSWORD_RULE}`);
      return;
    }
    if (password !== form.get('repeat')) {
      setError('The two passwords don’t match. Please type them again.');
      return;
    }
    await setPassword(password);
    navigate('/dashboard', { replace: true });
  });

  if (sessionLoading) return <Loading />;

  if (linkFailed || !session) {
    return (
      <Screen title="This link doesn’t work any more">
        <p className="text-stone-700">Links in our emails work once and run out after a while. Ask for a new one to carry on.</p>
        <TextLink><Link to="/forgot-password">Send me a new link</Link></TextLink>
      </Screen>
    );
  }

  return (
    <Screen title="Choose a password">
      <p className="break-words text-stone-700">For {session.user.email}</p>
      {error && <Notice tone="error">{error}</Notice>}
      <form onSubmit={submit} className="flex flex-col gap-5">
        <PasswordField label="New password" name="password" autoComplete="new-password" hint={PASSWORD_RULE} />
        <PasswordField label="Type it again" name="repeat" autoComplete="new-password" />
        <Button type="submit" busy={busy}>Save password</Button>
      </form>
    </Screen>
  );
}
