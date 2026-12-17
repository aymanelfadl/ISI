-- Semestres, parcours, enseignants et modules
begin;

create table public.semesters (
    id smallint primary key check (id between 1 and 4),
    name text not null
);

create table public.tracks (
    code text primary key,
    name text not null unique,
    icon text not null
);

insert into
    public.semesters
values (1, 'Semestre 1'),
    (2, 'Semestre 2'),
    (3, 'Semestre 3'),
    (4, 'Semestre 4');

insert into
    public.tracks
values (
        'crs',
        'Cloud, Réseaux & Sécurité',
        'cloud-check'
    ),
    (
        'sd',
        'Data Science',
        'chart-bar'
    );

create table public.teachers (
    id uuid primary key default gen_random_uuid (),
    name text not null check (btrim(name) <> ''),
    role text not null,
    academic_title text,
    speciality text,
    coordinator boolean not null default false,
    icon text,
    published boolean not null default false
);

create table public.modules (
    id uuid primary key default gen_random_uuid (),
    name text not null check (btrim(name) <> ''),
    semester_id smallint not null references public.semesters,
    track_code text references public.tracks,
    teacher_id uuid references public.teachers on delete set null,
    external_instructor text,
    icon text not null default 'books',
    position integer not null default 0,
    published boolean not null default false,
    check (
        track_code is null
        or semester_id = 3
    ),
    check (
        teacher_id is null
        or external_instructor is null
    )
);

create index modules_teacher on public.modules (teacher_id);

create index modules_order on public.modules (
    semester_id,
    track_code,
    position
);

alter table public.semesters enable row level security;

revoke all on public.semesters from public, anon, authenticated;

grant select on public.semesters to anon, authenticated;

grant insert, update, delete on public.semesters to authenticated;

create policy admin_manage on public.semesters for all to authenticated using (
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

create policy read_reference on public.semesters for
select to anon, authenticated using (true);

alter table public.tracks enable row level security;

revoke all on public.tracks from public, anon, authenticated;

grant select on public.tracks to anon, authenticated;

grant insert, update, delete on public.tracks to authenticated;

create policy admin_manage on public.tracks for all to authenticated using (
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

create policy read_reference on public.tracks for
select to anon, authenticated using (true);

alter table public.teachers enable row level security;

revoke all on public.teachers from public, anon, authenticated;

grant select on public.teachers to anon, authenticated;

grant insert, update, delete on public.teachers to authenticated;

create policy admin_manage on public.teachers for all to authenticated using (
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

create policy read_published on public.teachers for
select to anon, authenticated using (published);

alter table public.modules enable row level security;

revoke all on public.modules from public, anon, authenticated;

grant select on public.modules to anon, authenticated;

grant insert, update, delete on public.modules to authenticated;

create policy admin_manage on public.modules for all to authenticated using (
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

create policy read_published on public.modules for
select to anon, authenticated using (published);

commit;