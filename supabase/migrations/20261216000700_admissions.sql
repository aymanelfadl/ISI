-- Questions, conditions, pièces et sélection
begin;

create table public.admission_faq (
    id uuid primary key default gen_random_uuid (),
    question text not null check (btrim(question) <> ''),
    answer text not null check (btrim(answer) <> ''),
    icon text not null default 'student',
    position integer not null default 0,
    published boolean not null default false
);

create table public.admission_items (
    id uuid primary key default gen_random_uuid (),
    section text not null check (
        section in (
            'eligibility',
            'documents',
            'selection'
        )
    ),
    label text not null check (btrim(label) <> ''),
    icon text not null default 'file-text',
    position integer not null default 0,
    published boolean not null default false
);

alter table public.admission_faq enable row level security;

revoke all on public.admission_faq from public, anon, authenticated;

grant select on public.admission_faq to anon, authenticated;

grant insert,
update,
delete on public.admission_faq to authenticated;

create policy admin_manage on public.admission_faq for all to authenticated using (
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

create policy read_published on public.admission_faq for
select to anon, authenticated using (published);

alter table public.admission_items enable row level security;

revoke all on public.admission_items
from public, anon, authenticated;

grant select on public.admission_items to anon, authenticated;

grant insert,
update,
delete on public.admission_items to authenticated;

create policy admin_manage on public.admission_items for all to authenticated using (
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

create policy read_published on public.admission_items for
select to anon, authenticated using (published);

commit;