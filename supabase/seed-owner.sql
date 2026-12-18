-- Step 1.3: make one existing user the owner.
--
-- Run by hand in the Supabase SQL editor, once per owner. It is NOT run by `supabase db reset`
-- (only seed.sql is). The SQL editor runs as postgres, which is the only way to create the first
-- owner: through the API, RLS lets only an existing owner write user_roles.
--
-- 1. Invite the user first: Authentication → Users → Invite user.
-- 2. Copy their user id (UUID) from that list and paste it below, replacing the placeholder.
--    Left as is, the placeholder fails the uuid cast, so nothing is written by accident.
-- 3. Run it. It prints the row it wrote.
--
-- Testing: use Lucas's own account. At handover, run it for Mai, then delete Lucas's row.

insert into public.user_roles (user_id, role)
values ('PASTE-USER-ID-HERE'::uuid, 'owner')
on conflict (user_id) do update set role = excluded.role
returning user_id, role, created_at;
