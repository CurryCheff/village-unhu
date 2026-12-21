import React, { useState } from 'react';
import { inviteArtist } from '../data/invite';
import { Button, Field, Notice, useSubmit } from './ui';

// Owner only (OwnerRoute). The invite-artist function checks the role again on the server.
export default function InvitePage() {
  const [invited, setInvited] = useState(null); // { name, email } after a successful invite
  const { busy, error, submit } = useSubmit(async (form) => {
    const name = form.get('name').trim();
    const email = form.get('email').trim();
    await inviteArtist(email, name);
    setInvited({ name, email });
  });

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="font-serif text-38 font-medium">Invite an artist</h1>
        <p className="max-w-140 text-16 leading-normal text-muted">
          We’ll email them a link to set a password and sign in. Their page stays hidden from the website until you choose to show it.
        </p>
      </div>
      <div className="flex max-w-140 flex-col gap-5 rounded-20 border border-line bg-surface p-6 sm:p-8">
        {invited ? (
          <>
            <Notice>
              Invite sent to {invited.name} at {invited.email}. They’ll get an email with a link to set their password. The link
              only works for about an hour, so let them know it’s coming. Ask them to tap the link in the email once. Don’t copy or
              forward it. If it doesn’t arrive, ask them to check their spam folder.
            </Notice>
            <Button onClick={() => setInvited(null)}>Invite another artist</Button>
          </>
        ) : (
          <>
            {error && <Notice tone="error">{error}</Notice>}
            <form onSubmit={submit} className="flex flex-col gap-5">
              <Field label="Artist’s name" name="name" autoComplete="off" maxLength={100} placeholder="As it should appear on the website" />
              <Field label="Their email" name="email" type="email" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={254} placeholder="artist@example.com" />
              <Button type="submit" busy={busy}>Send the invite</Button>
            </form>
          </>
        )}
      </div>
    </>
  );
}
