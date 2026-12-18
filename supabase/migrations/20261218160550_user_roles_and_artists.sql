-- Phase 1, Step 1.1: roles and artist profiles, with Row Level Security from the start.
-- Every auth check is written as (select auth.uid()) / (select private.is_owner()) so Postgres
-- runs it once per query, not once per row.

-- ---------------------------------------------------------------------------
-- Private schema for helpers. It is not in the Data API's exposed schemas, so nothing here
-- can be called over /rest/v1/rpc.
-- ---------------------------------------------------------------------------
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to authenticated;

-- ---------------------------------------------------------------------------
-- user_roles: who is the owner and who is an artist. Roles live here only (never user_metadata).
-- ---------------------------------------------------------------------------
create table public.user_roles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  role       text not null check (role in ('owner', 'artist')),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- artists: one profile per artist. user_id is empty until the artist accepts an invite.
-- ---------------------------------------------------------------------------
create table public.artists (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid unique references auth.users (id) on delete set null,
  display_name text not null check (char_length(display_name) between 1 and 100),
  slug         text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  medium       text check (char_length(medium) <= 80),
  bio          text check (char_length(bio) <= 5000),
  instagram    text check (instagram ~ '^[A-Za-z0-9._]{1,30}$'),
  photo_path   text,
  is_active    boolean not null default false,
  created_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- is_owner(): security definer so it can read user_roles even though only the owner may.
-- search_path is empty, so every name inside is fully qualified.
-- ---------------------------------------------------------------------------
create function private.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role = 'owner'
  );
$$;

revoke execute on function private.is_owner() from public, anon;
grant execute on function private.is_owner() to authenticated;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.user_roles enable row level security;
alter table public.artists    enable row level security;

-- Belt and braces on top of RLS: logged-out visitors can never write anything,
-- and can't touch user_roles at all.
revoke all on public.user_roles from anon;
revoke insert, update, delete, truncate on public.artists from anon;

-- user_roles ----------------------------------------------------------------

create policy "Owner can read all roles"
  on public.user_roles for select
  to authenticated
  using ((select private.is_owner()));

-- The owner manages everyone's role except their own, so nobody (owner included)
-- can change or remove their own role.
create policy "Owner can add roles for others"
  on public.user_roles for insert
  to authenticated
  with check ((select private.is_owner()) and user_id <> (select auth.uid()));

create policy "Owner can change roles of others"
  on public.user_roles for update
  to authenticated
  using ((select private.is_owner()) and user_id <> (select auth.uid()))
  with check ((select private.is_owner()) and user_id <> (select auth.uid()));

create policy "Owner can remove roles of others"
  on public.user_roles for delete
  to authenticated
  using ((select private.is_owner()) and user_id <> (select auth.uid()));

-- artists -------------------------------------------------------------------

create policy "Anyone can read active artists"
  on public.artists for select
  to anon, authenticated
  using (is_active);

create policy "Artist can read own row"
  on public.artists for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "Artist can update own row"
  on public.artists for update
  to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Owner can read all artists"
  on public.artists for select
  to authenticated
  using ((select private.is_owner()));

create policy "Owner can add artists"
  on public.artists for insert
  to authenticated
  with check ((select private.is_owner()));

create policy "Owner can update artists"
  on public.artists for update
  to authenticated
  using ((select private.is_owner()))
  with check ((select private.is_owner()));

create policy "Owner can delete artists"
  on public.artists for delete
  to authenticated
  using ((select private.is_owner()));

-- An artist may edit their own profile text and photo, but not the fields that control
-- who owns the row, its public address or whether it is live. RLS can't limit columns,
-- so a trigger does it. The owner is not limited.
create function private.artists_guard_owner_fields()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not private.is_owner() and (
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

revoke execute on function private.artists_guard_owner_fields() from public, anon, authenticated;

create trigger artists_guard_owner_fields
  before update on public.artists
  for each row execute function private.artists_guard_owner_fields();
