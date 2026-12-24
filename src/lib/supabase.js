import { createClient } from '@supabase/supabase-js';

// The one Supabase client for the whole app. Only src/data/ should import it (CLAUDE.md rule 8).
// Importing this file throws if the env vars are missing, so public-site code must load it in a
// way that can fail safely and fall back to static content (rule 9).

const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!url || !publishableKey) {
  throw new Error(
    'Supabase is not configured: set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in .env.local '
      + '(or as build variables on the host). See .env.example.',
  );
}

if (publishableKey.startsWith('sb_secret_')) {
  throw new Error('VITE_SUPABASE_PUBLISHABLE_KEY holds a secret key. Use the sb_publishable_ key; the secret key belongs only in Edge Functions.');
}

export const supabase = createClient(url, publishableKey, { auth: { detectSessionInUrl: false } });
