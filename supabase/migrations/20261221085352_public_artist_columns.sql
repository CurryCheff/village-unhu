-- Logged-out visitors may read only the public columns of artists (Step 1.6).
-- Rows are still limited by RLS: the "Anyone can read active artists" policy shows anon active rows only.
-- Never public: id, user_id, created_at. Roles stay unreadable to anon (no grant on user_roles).
-- is_active is readable so the public site can ask for active artists only (needed when the person
-- browsing is signed in); anon can only ever see rows where it is true, so it reveals nothing.

revoke all on public.artists from anon;

grant select (slug, display_name, medium, bio, instagram, photo_path, is_active)
  on public.artists to anon;
