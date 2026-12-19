import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { loadAccount, onAuthChange, signOut } from '../data/auth';

const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }) {
  const [session, setSession] = useState(undefined); // undefined until the saved session is checked
  const [sessionEnded, setSessionEnded] = useState(false);
  const [account, setAccount] = useState(null); // { userId, role, name } or { userId, failed }
  const [attempt, setAttempt] = useState(0);
  const loggingOut = useRef(false);

  const user = session?.user ?? null;
  const userId = user?.id;

  useEffect(() => onAuthChange((event, nextSession) => {
    if (event === 'SIGNED_OUT') setSessionEnded(!loggingOut.current);
    if (event === 'SIGNED_IN') setSessionEnded(false);
    setSession(nextSession);
  }), []);

  useEffect(() => {
    if (!userId) return undefined;
    let current = true;
    setAccount(null);
    loadAccount(userId).then(
      (loaded) => current && setAccount({ userId, ...loaded }),
      () => current && setAccount({ userId, failed: true }),
    );
    return () => { current = false; };
  }, [userId, attempt]);

  async function logOut() {
    loggingOut.current = true;
    try {
      await signOut();
    } finally {
      loggingOut.current = false;
    }
  }

  // Ignore an account loaded for someone who has since logged out.
  const ownAccount = account && account.userId === userId ? account : null;

  const value = {
    session,
    user,
    role: ownAccount?.role ?? null,
    name: ownAccount?.name ?? null,
    sessionLoading: session === undefined,
    accountLoading: Boolean(user) && !ownAccount,
    accountFailed: Boolean(ownAccount?.failed),
    sessionEnded,
    retryAccount: () => setAttempt((count) => count + 1),
    logOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
