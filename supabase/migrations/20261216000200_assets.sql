-- Métadonnées des fichiers, privées jusqu’à la migration Storage
begin;

-- Paths are relative to one private Storage bucket. Metadata can precede uploads.
create table public.assets (
    id uuid primary key default gen_random_uuid (),
    path text not null unique check (
        btrim(path) <> ''
        and path not like '/%'
    ),
    name text not null,
    mime_type text not null,
    alt_text text,
    created_at timestamptz not null default now()
);

alter table public.assets enable row level security;

revoke all on public.assets from public, anon, authenticated;

grant select on public.assets to anon, authenticated;

grant insert, update, delete on public.assets to authenticated;

create policy admin_manage on public.assets for all to authenticated using (
    (
        select isi_private.is_admin ()
    )
)
with
    check (
        (
            select isi_private.is_admin ()
        )
    );

commit;