-- Step 1.5: a signed-in person may read their own role, so the app knows whether to show the
-- owner or the artist dashboard. Read only: nobody can change their own role (Step 1.1), and
-- only the owner can see other people's.
create policy "Person can read own role"
  on public.user_roles for select
  to authenticated
  using (user_id = (select auth.uid()));
