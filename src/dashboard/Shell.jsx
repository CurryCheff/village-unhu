import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from './AuthProvider';
import Icon from './icons';
import { Notice, useSubmit } from './ui';

const navItem = 'press flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-12 border-0 px-3.5 text-left font-sans text-16 no-underline hover:bg-nav-hover active:bg-accent';

const navLinkClass = ({ isActive }) => `${navItem} ${isActive ? 'bg-accent font-semibold text-primary-dark' : 'bg-transparent text-ink'}`;

export function SignOutButton() {
  const { logOut } = useAuth();
  const { busy, error, submit } = useSubmit(logOut);

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      {error && <Notice tone="error">{error}</Notice>}
      <button type="submit" disabled={busy} className={`${navItem} bg-transparent text-muted`}>
        <Icon name="signOut" />
        Sign out
      </button>
    </form>
  );
}

// Sidebar and content area. They sit side by side from 820px (260 + 560), the width where the
// mockup's columns stop fitting; below that the sidebar goes on top.
export default function Shell({ children }) {
  const { name, role, user } = useAuth();
  const { pathname } = useLocation();
  const displayName = name ?? user.email;
  const initials = name ? name.split(/\s+/).map((word) => word.charAt(0)).join('').slice(0, 2) : displayName.charAt(0);

  return (
    <div className="flex flex-1 flex-col min-[820px]:flex-row">
      <nav aria-label="Main" className="flex shrink-0 flex-col gap-1.5 border-0 border-b border-line bg-surface px-4 py-6 min-[820px]:w-65 min-[820px]:border-r min-[820px]:border-b-0">
        <div className="flex items-center gap-2.5 px-3.5 pb-5">
          <span className="flex text-primary"><Icon name="leaf" size={30} /></span>
          <span className="font-serif text-22 font-semibold">Village Unhu</span>
        </div>
        <NavLink to="/dashboard" end className={navLinkClass}>
          <Icon name="home" />
          Home
        </NavLink>
        {role === 'owner' && (
          <NavLink to="/dashboard/invite" className={navLinkClass}>
            <Icon name="invite" />
            Invite an artist
          </NavLink>
        )}
        <div className="flex-1" />
        <div className="mt-4 flex items-center gap-3 border-0 border-t border-line p-3.5">
          <div aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-avatar text-14 font-semibold text-avatar-ink uppercase">{initials}</div>
          <div className="flex min-w-0 flex-col">
            <span className="truncate text-15 font-semibold" title={displayName}>{displayName}</span>
            <span className="text-13 text-muted">{role === 'owner' ? 'Owner and admin' : 'Artist'}</span>
          </div>
        </div>
        <SignOutButton />
      </nav>
      {/* The key replays the fade when someone moves to another section. */}
      <main key={pathname} className="enter flex min-w-0 flex-1 flex-col gap-7 px-4 pt-8 pb-20 sm:px-12 sm:pt-10">{children}</main>
    </div>
  );
}
