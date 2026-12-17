-- Employeurs et témoignages des diplômés
begin;

create table public.employers (
    id uuid primary key default gen_random_uuid (),
    name text not null unique,
    logo_id uuid references public.assets on delete set null,
    published boolean not null default false
);

create table public.testimonials (
    id uuid primary key default gen_random_uuid (),
    student_id uuid not null references public.students on delete restrict,
    employer_id uuid references public.employers on delete set null,
    job_title text,
    review text not null,
    homepage boolean not null default false,
    published boolean not null default false
);

create index testimonials_student on public.testimonials (student_id);

create index testimonials_employer on public.testimonials (employer_id);

alter table public.employers enable row level security;

revoke all on public.employers from public, anon, authenticated;

grant select on public.employers to anon, authenticated;

grant insert, update, delete on public.employers to authenticated;

create policy admin_manage on public.employers for all to authenticated using (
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

create policy read_published on public.employers for
select to anon, authenticated using (published);

alter table public.testimonials enable row level security;

revoke all on public.testimonials from public, anon, authenticated;

grant select on public.testimonials to anon, authenticated;

grant insert, update, delete on public.testimonials to authenticated;

create policy admin_manage on public.testimonials for all to authenticated using (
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

create policy read_testimonials on public.testimonials for
select to anon, authenticated using (
        published
        and exists (
            select 1
            from public.students s
            where
                s.id = student_id
        )
    );

commit;