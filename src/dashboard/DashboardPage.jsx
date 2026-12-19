import React from 'react';
import { useAuth } from './AuthProvider';

export default function DashboardPage() {
  const { name, user } = useAuth();

  return (
    <>
      <h1 className="font-serif text-38 font-medium wrap-anywhere">Welcome, {name ?? user.email}</h1>
      <div className="flex flex-col gap-2 rounded-20 border border-line bg-surface p-10 text-center">
        <h2 className="font-serif text-24 font-medium">Nothing here yet</h2>
        <p className="text-16 text-muted">Your tools for looking after the website will appear here.</p>
      </div>
    </>
  );
}
