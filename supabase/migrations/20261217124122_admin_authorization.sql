begin;
-- Expose only the caller's membership. The admin list stays private.
create function public.is_admin() returns boolean
language sql stable security invoker set search_path = ''
as $$ select isi_private.is_admin() $$;

revoke all on function public.is_admin () from public, anon;

grant execute on function public.is_admin () to authenticated;

commit;