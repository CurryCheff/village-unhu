import React from 'react';
import { useNavigate } from 'react-router-dom';
import { linkFailed, setPassword } from '../data/auth';
import { useAuth } from './AuthProvider';
import { isStrongPassword, PASSWORD_RULE } from './authMessages';
import { Button, GhostLink, Loading, Notice, PasswordField, Screen, useSubmit } from './ui';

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
    await setPassword(password, session);
    navigate('/dashboard', { replace: true });
  });

  if (sessionLoading) return <Loading />;

  if (linkFailed || !session) {
    return (
      <Screen
        title="This link doesn’t work any more"
        intro="Links in our emails work once and run out after a while. Ask for a new one to carry on."
      >
        <GhostLink to="/forgot-password">Send me a new link</GhostLink>
      </Screen>
    );
  }

  return (
    <Screen title="Choose a password" intro={`For ${session.user.email}`}>
      {error && <Notice tone="error">{error}</Notice>}
      <form onSubmit={submit} className="flex flex-col gap-5">
        <PasswordField label="New password" name="password" autoComplete="new-password" hint={PASSWORD_RULE} />
        <PasswordField label="Type it again" name="repeat" autoComplete="new-password" />
        <Button type="submit" busy={busy}>Save password</Button>
      </form>
    </Screen>
  );
}
