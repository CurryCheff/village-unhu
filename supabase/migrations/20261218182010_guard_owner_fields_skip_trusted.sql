-- The owner-only-fields guard (Step 1.1) now applies only to requests with a signed-in user.
-- With no user (auth.uid() is null) the caller is a trusted context: the SQL editor / postgres,
-- or a server using the secret key (e.g. an Edge Function). Logged-out visitors can't reach
-- this trigger anyway: anon has no update grant on artists.
-- The 15-active-artists limit (private.artists_limit_active) is unchanged and still applies to everyone.

create or replace function private.artists_guard_owner_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) is not null
    and not private.is_owner()
    and (
         new.id         is distinct from old.id
      or new.user_id    is distinct from old.user_id
      or new.slug       is distinct from old.slug
      or new.is_active  is distinct from old.is_active
      or new.created_at is distinct from old.created_at
    ) then
    raise exception 'Only the owner can change id, user_id, slug, is_active or created_at'
      using errcode = '42501';
  end if;
  return new;
end;
$$;
