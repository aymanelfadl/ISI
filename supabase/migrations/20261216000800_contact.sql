-- Coordonnées et horaires
begin;

create table public.contact (
    id smallint primary key default 1 check (id = 1),
    email text not null,
    phone text,
    mobile text,
    address text,
    location_name text,
    maps_url text,
    maps_embed text,
    itinerary_url text,
    opening_hours jsonb not null default '{}' check (
        jsonb_typeof(opening_hours) = 'object'
    ),
    published boolean not null default false
);

alter table public.contact enable row level security;

revoke all on public.contact from public, anon, authenticated;

grant select on public.contact to anon, authenticated;

grant insert, update, delete on public.contact to authenticated;

create policy admin_manage on public.contact for all to authenticated using (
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

create policy read_published on public.contact for
select to anon, authenticated using (published);

commit;