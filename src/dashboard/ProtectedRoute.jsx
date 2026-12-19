import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import LogOutButton from './LogOutButton';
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
      <Screen title="We couldn’t load your account">
        <p className="text-stone-700">Check your internet connection and try again.</p>
        <Button onClick={retryAccount}>Try again</Button>
      </Screen>
    );
  }
  if (!role) {
    return (
      <Screen title="Your account isn’t ready yet">
        <p className="text-stone-700">Please contact Village Unhu so we can finish setting it up.</p>
        <LogOutButton />
      </Screen>
    );
  }
  return <Outlet />;
}
