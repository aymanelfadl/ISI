-- Accès administrateur et contrôle des comptes Supabase Auth
begin;

create schema if not exists isi_private;

revoke all on schema isi_private from public, anon, authenticated;

grant usage on schema isi_private to authenticated;

create table isi_private.admins (
    user_id uuid primary key references auth.users (id) on delete cascade
);

alter table isi_private.admins enable row level security;

revoke all on isi_private.admins from public, anon, authenticated;

create function isi_private.is_admin() returns boolean
language sql stable security definer set search_path = ''
as $$
  select exists (select 1 from isi_private.admins where user_id = auth.uid())
$$;

revoke all on function isi_private.is_admin () from public, anon;

grant execute on function isi_private.is_admin () to authenticated;

commit;