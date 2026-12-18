-- At most 15 artists can be active (shown on the public site) at once.
-- The invite-artist function checks this before sending an invite, for a friendly message; this
-- trigger is the rule itself, so it also holds when the owner activates an artist from the
-- dashboard or the SQL editor. Rows that are already active are not affected by other edits.

create function private.artists_limit_active()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  max_active constant integer := 15;
  active_count integer;
begin
  if new.is_active and (tg_op = 'INSERT' or not old.is_active) then
    -- Two activations at the same moment queue here, so both can't squeeze in at 14.
    perform pg_advisory_xact_lock(hashtext('public.artists active limit'));

    select count(*) into active_count
    from public.artists
    where is_active and id <> new.id;

    if active_count >= max_active then
      raise exception 'There are already % active artists. Deactivate one before activating another.', max_active
        using errcode = '23514';
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function private.artists_limit_active() from public, anon, authenticated;

create trigger artists_limit_active
  before insert or update of is_active on public.artists
  for each row execute function private.artists_limit_active();
