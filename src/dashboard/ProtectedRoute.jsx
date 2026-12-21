import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import Shell, { SignOutButton } from './Shell';
import { Button, Loading, Screen } from './ui';

// Decides what to show. The database's Row Level Security is what protects the data.
export default function ProtectedRoute() {
  const { session, role, sessionLoading, accountLoading, accountFailed, retryAccount } = useAuth();
  const location = useLocation();

  if (sessionLoading) return <Loading />;
  if (!session) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (accountLoading) return <Loading />;

  if (accountFailed) {
    return (
      <Screen title="We couldn’t load your account" intro="Check your internet connection and try again.">
        <Button onClick={retryAccount}>Try again</Button>
      </Screen>
    );
  }
  if (!role) {
    return (
      <Screen title="Your account isn’t ready yet" intro="Please contact Village Unhu so we can finish setting it up.">
        <SignOutButton />
      </Screen>
    );
  }
  return <Shell><Outlet /></Shell>;
}

// Hides owner screens from artists. The invite-artist function and Row Level Security are what
// actually stop an artist; this only keeps them away from a screen that would refuse them.
export function OwnerRoute() {
  const { role } = useAuth();
  return role === 'owner' ? <Outlet /> : <Navigate to="/dashboard" replace />;
}
