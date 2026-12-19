import React from 'react';
import { useAuth } from './AuthProvider';
import LogOutButton from './LogOutButton';
import { Screen } from './ui';

export default function DashboardPage() {
  const { name, user } = useAuth();

  return (
    <Screen title={<span className="break-words">Welcome, {name ?? user.email}</span>}>
      <LogOutButton />
    </Screen>
  );
}
