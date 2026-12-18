// invite-artist: the owner invites a new artist by email (Phase 1, Step 1.4).
//
// POST { email, display_name } with the owner's session token on Authorization: Bearer <token>.
// 1. Checks the token and that the caller's role in user_roles is 'owner' (401 / 403 otherwise).
// 2. Validates the input and refuses when MAX_ACTIVE_ARTISTS artists are already active.
// 3. Sends the Supabase invite email, then adds a user_roles row (artist) and an artists row
//    (hidden until the owner activates it). If saving fails, the new login is deleted again.
//
// The secret key comes from SUPABASE_SECRET_KEYS, which Supabase provides to every function.
// ALLOWED_ORIGINS (a function secret, comma-separated) lists the site origins allowed by CORS.

import { createClient } from 'npm:@supabase/supabase-js@2.120.1';
import { MAX_ACTIVE_ARTISTS, pickFreeSlug, slugify, validateInput } from './validate.ts';

const allowedOrigins = (Deno.env.get('ALLOWED_ORIGINS') ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

function corsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = { Vary: 'Origin' };
  if (origin && allowedOrigins.includes(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
    headers['Access-Control-Allow-Headers'] = 'authorization, x-client-info, apikey, content-type';
    headers['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
  }
  return headers;
}

function respond(status: number, body: unknown, origin: string | null): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), 'Content-Type': 'application/json' },
  });
}

function fail(status: number, code: string, message: string, origin: string | null): Response {
  return respond(status, { error: { code, message } }, origin);
}

Deno.serve(async (req) => {
  const origin = req.headers.get('Origin');

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }
  // Browsers send Origin; a page on any other site is refused outright.
  if (origin && !allowedOrigins.includes(origin)) {
    return fail(403, 'origin_not_allowed', 'This site is not allowed to invite artists.', origin);
  }
  if (req.method !== 'POST') {
    return fail(405, 'method_not_allowed', 'Use POST.', origin);
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  let secretKey: string | undefined;
  try {
    secretKey = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}').default;
  } catch {
    secretKey = undefined;
  }
  if (!supabaseUrl || !secretKey) {
    return fail(500, 'server_misconfigured', 'The invite service is not set up correctly.', origin);
  }
  const admin = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // 1. Who is calling, and are they the owner?
  const token = (req.headers.get('Authorization') ?? '').replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return fail(401, 'not_signed_in', 'Sign in as the owner to invite artists.', origin);
  }
  const { data: userData, error: userError } = await admin.auth.getUser(token);
  if (userError || !userData.user) {
    return fail(401, 'invalid_session', 'Your session has expired. Sign in again.', origin);
  }
  const { data: roleRow, error: roleError } = await admin
    .from('user_roles')
    .select('role')
    .eq('user_id', userData.user.id)
    .maybeSingle();
  if (roleError) {
    return fail(500, 'role_check_failed', 'Could not check your role. Try again.', origin);
  }
  if (roleRow?.role !== 'owner') {
    return fail(403, 'not_owner', 'Only the owner can invite artists.', origin);
  }

  // 2. Is the request valid, and is there room for another artist?
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return fail(400, 'invalid_json', 'Send a JSON object with email and display_name.', origin);
  }
  const input = validateInput(body);
  if (!input.ok) {
    return fail(400, input.code, input.message, origin);
  }

  const { count: activeCount, error: countError } = await admin
    .from('artists')
    .select('id', { count: 'exact', head: true })
    .eq('is_active', true);
  if (countError || activeCount === null) {
    return fail(500, 'count_failed', 'Could not count active artists. Try again.', origin);
  }
  if (activeCount >= MAX_ACTIVE_ARTISTS) {
    return fail(
      409,
      'artist_limit_reached',
      `There are already ${MAX_ACTIVE_ARTISTS} active artists. Deactivate one before inviting another.`,
      origin,
    );
  }

  const baseSlug = slugify(input.displayName);
  const { data: similar, error: slugError } = await admin
    .from('artists')
    .select('slug')
    .like('slug', `${baseSlug}%`);
  if (slugError) {
    return fail(500, 'slug_check_failed', 'Could not check the artist’s page address. Try again.', origin);
  }
  const slug = pickFreeSlug(baseSlug, (similar ?? []).map((row) => row.slug));

  // 3. Invite, then save. The invite link lands on the dashboard's set-password screen.
  const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(input.email, {
    redirectTo: origin ? `${origin}/dashboard/set-password` : undefined,
  });
  if (inviteError || !invited.user) {
    if (inviteError?.code === 'email_exists' || inviteError?.code === 'user_already_exists') {
      return fail(409, 'email_exists', 'That email address already has an account.', origin);
    }
    if (inviteError?.code === 'over_email_send_rate_limit') {
      return fail(429, 'email_rate_limited', 'Too many emails sent recently. Wait a while and try again.', origin);
    }
    if (inviteError?.code === 'email_address_not_authorized') {
      return fail(
        502,
        'email_not_authorized',
        'The invite email could not be sent to that address. Until custom email is set up, Supabase only sends to members of the project team.',
        origin,
      );
    }
    return fail(502, 'invite_failed', 'The invite email could not be sent. Try again.', origin);
  }
  const newUserId = invited.user.id;

  const { error: roleInsertError } = await admin
    .from('user_roles')
    .insert({ user_id: newUserId, role: 'artist' });
  const { data: artist, error: artistInsertError } = roleInsertError
    ? { data: null, error: roleInsertError }
    : await admin
      .from('artists')
      .insert({ user_id: newUserId, display_name: input.displayName, slug })
      .select('id, display_name, slug, is_active')
      .single();

  if (roleInsertError || artistInsertError) {
    // Undo the invite so a retry starts clean. Deleting the login also removes its role row.
    await admin.auth.admin.deleteUser(newUserId);
    return fail(500, 'save_failed', 'The artist could not be saved. Nothing was created; try again.', origin);
  }

  return respond(201, { artist }, origin);
});
