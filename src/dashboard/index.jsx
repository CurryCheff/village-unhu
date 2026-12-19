import React from 'react';
import { Outlet } from 'react-router-dom';
import AuthProvider from './AuthProvider';
import './dashboard.css';

// Everything behind the login, loaded as one separate bundle so public pages never download it.
export function DashboardLayout() {
  return (
    <AuthProvider>
      <Outlet />
    </AuthProvider>
  );
}

export { default as DashboardPage } from './DashboardPage';
export { default as ForgotPasswordPage } from './ForgotPasswordPage';
export { default as LoginPage } from './LoginPage';
export { default as ProtectedRoute } from './ProtectedRoute';
export { default as SetPasswordPage } from './SetPasswordPage';
