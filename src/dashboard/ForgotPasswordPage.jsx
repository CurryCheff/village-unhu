import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { sendPasswordReset } from '../data/auth';
import { Button, Field, Notice, Screen, TextLink, useSubmit } from './ui';

export default function ForgotPasswordPage() {
  const [sentTo, setSentTo] = useState('');
  const { busy, error, submit } = useSubmit(async (form) => {
    const email = form.get('email').trim();
    await sendPasswordReset(email);
    setSentTo(email);
  });

  return (
    <Screen title="Reset your password">
      {sentTo ? (
        // Says the same thing whether or not the account exists, so nobody can check who has one.
        <Notice>If {sentTo} has an account, we’ve sent it a link to set a new password. Check your spam folder too.</Notice>
      ) : (
        <>
          <p className="text-stone-700">Enter your email address and we’ll send you a link to set a new password.</p>
          {error && <Notice tone="error">{error}</Notice>}
          <form onSubmit={submit} className="flex flex-col gap-5">
            <Field label="Email" name="email" type="email" autoComplete="username" />
            <Button type="submit" busy={busy}>Send the link</Button>
          </form>
        </>
      )}
      <TextLink><Link to="/login">Back to log in</Link></TextLink>
    </Screen>
  );
}
