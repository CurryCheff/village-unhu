import React from 'react';
import { useAuth } from './AuthProvider';
import { Button, Notice, useSubmit } from './ui';

export default function LogOutButton() {
  const { logOut } = useAuth();
  const { busy, error, submit } = useSubmit(logOut);

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {error && <Notice tone="error">{error}</Notice>}
      <Button type="submit" busy={busy}>Log out</Button>
    </form>
  );
}
