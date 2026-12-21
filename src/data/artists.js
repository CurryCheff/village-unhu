import { fallbackArtists } from '../content/artists.fallback';

// The public site's artists. Never throws: if Supabase is down, slow or refuses, it returns the
// copy saved from the last good visit, then the static fallback list (CLAUDE.md rule 9).

const CACHE_KEY = 'village-unhu:artists:v1';
const TIMEOUT_MS = 5000;

// Only the public columns: logged-out visitors can't read the others (migration public_artist_columns).
const PUBLIC_COLUMNS = 'slug, display_name, medium, bio';

function toArtist(row) {
  return { slug: row.slug, name: row.display_name, discipline: row.medium ?? '', bio: row.bio ?? '' };
}

function isArtistList(value) {
  return Array.isArray(value)
    && value.every((artist) => typeof artist?.slug === 'string' && typeof artist?.name === 'string');
}

// Storage can be blocked or full (private browsing, old phones), so both helpers fail quietly.
function readCache() {
  try {
    const saved = JSON.parse(window.localStorage.getItem(CACHE_KEY));
    return isArtistList(saved) ? saved : null;
  } catch {
    return null;
  }
}

function writeCache(artists) {
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(artists));
  } catch {
    // Nothing to do: the next visit fetches again.
  }
}

async function fetchActiveArtists() {
  // Loaded only when needed, so the public pages work even if the client can't load at all.
  const { supabase } = await import('../lib/supabase');
  const { data, error } = await supabase
    .from('artists')
    .select(PUBLIC_COLUMNS)
    .eq('is_active', true)
    .order('display_name');
  if (error) throw error;
  return data.map(toArtist);
}

function withTimeout(promise) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error('Supabase took too long')), TIMEOUT_MS);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

// What to show straight away, before the network answers.
export function getSavedArtists() {
  return readCache() ?? fallbackArtists;
}

export async function getPublicArtists() {
  try {
    const artists = await withTimeout(fetchActiveArtists());
    writeCache(artists);
    return artists;
  } catch {
    return getSavedArtists();
  }
}
