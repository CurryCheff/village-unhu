import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { readEmailLink, setPassword, spendEmailLink } from '../data/auth';
import { useAuth } from './AuthProvider';
import { isStrongPassword, PASSWORD_RULE } from './authMessages';
import { Button, GhostLink, Loading, Notice, PasswordField, Screen, useSubmit } from './ui';

// Supabase's answers when a link is used, too old or damaged. Anything else is worth another try.
const DEAD_LINK_CODES = ['otp_expired', 'validation_failed'];

// Where invite and reset emails land. A link with a token is only used up when the person presses
// Save. The older links log the person in as they open, so all that is left is the password.
export default function SetPasswordPage() {
  const { session, sessionLoading } = useAuth();
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const link = readEmailLink(hash);
  // Remembers which link failed, because a fresh one opened in the same tab doesn't reload the page.
  const [deadToken, setDeadToken] = useState(null);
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
    let linkSession = session;
    if (link) {
      try {
        linkSession = await spendEmailLink(link);
      } catch (failure) {
        if (!DEAD_LINK_CODES.includes(failure.code)) throw failure;
        setDeadToken(link.tokenHash);
        return;
      }
      // The token is spent and the person is logged in. Taking it out of the address means another
      // try, or a reload, goes straight to saving the password.
      navigate(pathname, { replace: true });
    }
    await setPassword(password, linkSession);
    navigate('/dashboard', { replace: true });
  });

  if (sessionLoading) return <Loading />;

  if (link ? !link.valid || link.tokenHash === deadToken : !session) {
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
    <Screen title="Choose a password" intro={link ? 'Saving signs you in as the person this email was sent to.' : `For ${session.user.email}`}>
      {error && <Notice tone="error">{error}</Notice>}
      <form onSubmit={submit} className="flex flex-col gap-5">
        <PasswordField label="New password" name="password" autoComplete="new-password" hint={PASSWORD_RULE} />
        <PasswordField label="Type it again" name="repeat" autoComplete="new-password" />
        <Button type="submit" busy={busy}>Save password</Button>
      </form>
    </Screen>
  );
}
