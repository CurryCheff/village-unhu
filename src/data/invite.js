import { supabase } from '../lib/supabase';

// The owner invites an artist by email through the invite-artist Edge Function, which checks
// that the caller is the owner (the real security check), sends the email and saves the artist.
// Throws an Error whose code is the function's error code, or 'network' when it couldn't be reached.
export async function inviteArtist(email, displayName) {
  const { data, error } = await supabase.functions.invoke('invite-artist', {
    body: { email, display_name: displayName },
  });
  if (!error) return data.artist;

  let code = 'invite_failed';
  if (error.name === 'FunctionsFetchError') code = 'network';
  if (error.name === 'FunctionsHttpError') {
    const body = await error.context.json().catch(() => null);
    code = body?.error?.code ?? code;
  }
  throw Object.assign(new Error(code), { code });
}
