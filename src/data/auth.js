import { supabase } from '../lib/supabase';

// Everything the app does with logins. Each call returns on success and throws the Supabase
// error on failure; src/dashboard/authMessages.js turns those into plain English.

function unwrap({ data, error }) {
  if (error) throw error;
  return data;
}

// Calls back straight away with the saved session (or null), then on every login and logout.
// Don't call Supabase inside the callback: the client waits for it and would lock up.
export function onAuthChange(callback) {
  const { data } = supabase.auth.onAuthStateChange(callback);
  return () => data.subscription.unsubscribe();
}

export async function signIn(email, password) {
  unwrap(await supabase.auth.signInWithPassword({ email, password }));
}

// Logs out this device only.
export async function signOut() {
  unwrap(await supabase.auth.signOut({ scope: 'local' }));
}

export async function sendPasswordReset(email) {
  unwrap(await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/dashboard/set-password`,
  }));
}

// Reads #token_hash=...&type=... from the emails that link straight to our page. Returns null when
// there is no such link, and { valid: false } when it isn't a complete invite or reset link.
// Links through Supabase's own page come back with a login (access_token), which the Supabase
// client picks up by itself, or with an error when they are used up or too old.
export function readEmailLink(hash) {
  const params = new URLSearchParams(hash.slice(1));
  if (params.has('access_token')) return null;
  if (!['token_hash', 'type', 'error'].some((key) => params.has(key))) return null;
  const tokenHash = params.get('token_hash');
  const type = params.get('type');
  return { tokenHash, type, valid: Boolean(tokenHash) && ['invite', 'recovery'].includes(type) };
}

// Spends the one-time token and logs the person in, replacing anyone already logged in here.
// Call it only when they press Save: a phone's link preview opens the page too.
export async function spendEmailLink({ tokenHash, type }) {
  return unwrap(await supabase.auth.verifyOtp({ token_hash: tokenHash, type })).session;
}

// A phone browser can lose its saved login while the page is open, so put it back from the
// session the page still holds. Supabase refuses it if it has really ended.
export async function setPassword(password, session) {
  const saved = unwrap(await supabase.auth.getSession());
  if (!saved.session) unwrap(await supabase.auth.setSession(session));
  unwrap(await supabase.auth.updateUser({ password }));
}

// The role comes from user_roles only, never from user_metadata. The owner has no artists row,
// so their name is null.
export async function loadAccount(userId) {
  const [role, artist] = await Promise.all([
    supabase.from('user_roles').select('role').eq('user_id', userId).maybeSingle(),
    supabase.from('artists').select('display_name').eq('user_id', userId).maybeSingle(),
  ]);
  return { role: unwrap(role)?.role ?? null, name: unwrap(artist)?.display_name ?? null };
}
