// Pure helpers for invite-artist: no Supabase or Deno APIs, so they can be tested on their own.

export const MAX_ACTIVE_ARTISTS = 15;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type InviteInput = { email: string; displayName: string };
export type ValidationResult =
  | ({ ok: true } & InviteInput)
  | { ok: false; code: string; message: string };

export function validateInput(body: unknown): ValidationResult {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { ok: false, code: 'invalid_body', message: 'Send a JSON object with email and display_name.' };
  }
  const { email, display_name: displayName } = body as Record<string, unknown>;

  if (typeof email !== 'string' || !EMAIL_PATTERN.test(email.trim()) || email.trim().length > 254) {
    return { ok: false, code: 'invalid_email', message: 'Enter a valid email address.' };
  }
  if (typeof displayName !== 'string') {
    return { ok: false, code: 'invalid_display_name', message: 'Enter the artist’s name.' };
  }
  const name = displayName.trim().replace(/\s+/g, ' ');
  if (name.length < 1 || name.length > 100) {
    return { ok: false, code: 'invalid_display_name', message: 'The artist’s name must be 1 to 100 characters.' };
  }
  if (slugify(name) === '') {
    return { ok: false, code: 'invalid_display_name', message: 'The artist’s name needs at least one letter or number.' };
  }
  return { ok: true, email: email.trim().toLowerCase(), displayName: name };
}

// "Tendai Mutasa-Chikore" -> "tendai-mutasa-chikore". Matches the slug check in the artists table.
export function slugify(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
    .replace(/-+$/g, '');
}

// First of base, base-2, base-3... that isn't already used.
export function pickFreeSlug(base: string, taken: string[]): string {
  const used = new Set(taken);
  if (!used.has(base)) return base;
  let n = 2;
  while (used.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}
