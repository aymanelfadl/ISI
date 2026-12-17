-- Promotions et étudiants
begin;

create table public.promotions (
    id uuid primary key default gen_random_uuid (),
    start_year smallint not null unique check (
        start_year between 1900 and 9997
    ),
    end_year integer generated always as (start_year + 2) stored,
    volume text unique,
    published boolean not null default false
);

create table public.students (
    id uuid primary key default gen_random_uuid (),
    promotion_id uuid not null references public.promotions on delete restrict,
    name text not null check (btrim(name) <> ''),
    quote text,
    linkedin_url text check (linkedin_url like 'https://%'),
    photo_id uuid references public.assets on delete set null,
    photo_position text default '50% 50%',
    position integer not null default 0,
    published boolean not null default false
);

create index students_roster on public.students (promotion_id, position);

create index students_photo on public.students (photo_id);

alter table public.promotions enable row level security;

revoke all on public.promotions from public, anon, authenticated;

grant select on public.promotions to anon, authenticated;

grant insert, update, delete on public.promotions to authenticated;

create policy admin_manage on public.promotions for all to authenticated using (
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

create policy read_published on public.promotions for
select to anon, authenticated using (published);

alter table public.students enable row level security;

revoke all on public.students from public, anon, authenticated;

grant select on public.students to anon, authenticated;

grant insert, update, delete on public.students to authenticated;

create policy admin_manage on public.students for all to authenticated using (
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

create policy read_students on public.students for
select to anon, authenticated using (
        published
        and exists (
            select 1
            from public.promotions p
            where
                p.id = promotion_id
        )
    );

commit;