import React from 'react';
import { Outlet } from 'react-router-dom';
import AuthProvider from './AuthProvider';
import './dashboard.css';

// Everything behind the login, loaded as one separate bundle so public pages never download it.
export function DashboardLayout() {
  return (
    <AuthProvider>
      {/* Fraunces already comes with the public site (index.html); only the dashboard needs Inter. */}
      <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&display=swap" />
      <div className="dashboard flex min-h-screen flex-col bg-page font-sans text-16 leading-[normal] text-ink">
        <Outlet />
      </div>
    </AuthProvider>
  );
}

export { default as DashboardPage } from './DashboardPage';
export { default as ForgotPasswordPage } from './ForgotPasswordPage';
export { default as InvitePage } from './InvitePage';
export { default as LoginPage } from './LoginPage';
export { OwnerRoute, default as ProtectedRoute } from './ProtectedRoute';
export { default as SetPasswordPage } from './SetPasswordPage';
