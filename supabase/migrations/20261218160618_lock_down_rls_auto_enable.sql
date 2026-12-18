-- Security advisor warnings 0028/0029: public.rls_auto_enable() is SECURITY DEFINER and could be
-- called by anyone through /rest/v1/rpc/rls_auto_enable. It came with the hosted project (we didn't
-- write it). Stop API roles from calling it. If it runs from an event trigger, that keeps working:
-- Postgres doesn't check EXECUTE when firing triggers.
-- The function doesn't exist in a fresh local stack, so only act if it is there.
do $$
begin
  if to_regprocedure('public.rls_auto_enable()') is not null then
    revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
  end if;
end;
$$;
