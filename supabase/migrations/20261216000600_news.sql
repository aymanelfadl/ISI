-- Catégories, actualités et pièces jointes
begin;

create table public.news_categories (
    id uuid primary key default gen_random_uuid (),
    name text not null unique
);

create table public.articles (
    id uuid primary key default gen_random_uuid (),
    slug text not null unique check (btrim(slug) <> ''),
    title text not null check (btrim(title) <> ''),
    category_id uuid not null references public.news_categories,
    author text not null default 'Master ISI',
    excerpt text,
    body_html text not null default '',
    cover_id uuid references public.assets on delete set null,
    lead boolean not null default false,
    homepage boolean not null default false,
    state text not null default 'draft' check (
        state in (
            'draft',
            'published',
            'archived'
        )
    ),
    publish_at timestamptz not null default now(),
    archive_at timestamptz,
    created_at timestamptz not null default now(),
    check (
        archive_at is null
        or archive_at > publish_at
    )
);

create index articles_schedule on public.articles (state, publish_at desc);

create index articles_category on public.articles (category_id);

create index articles_cover on public.articles (cover_id);

create table public.article_attachments (
    article_id uuid references public.articles on delete cascade,
    asset_id uuid references public.assets on delete restrict,
    position integer not null default 0,
    primary key (article_id, asset_id)
);

create index attachments_file on public.article_attachments (asset_id);

alter table public.news_categories enable row level security;

revoke all on public.news_categories
from public, anon, authenticated;

grant select on public.news_categories to anon, authenticated;

grant insert,
update,
delete on public.news_categories to authenticated;

create policy admin_manage on public.news_categories for all to authenticated using (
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

create policy read_reference on public.news_categories for
select to anon, authenticated using (true);

alter table public.articles enable row level security;

revoke all on public.articles from public, anon, authenticated;

grant select on public.articles to anon, authenticated;

grant insert, update, delete on public.articles to authenticated;

create policy admin_manage on public.articles for all to authenticated using (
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

create policy read_articles on public.articles for
select to anon, authenticated using (
        state = 'published'
        and publish_at <= now()
        and (
            archive_at is null
            or now() < archive_at
        )
    );

alter table public.article_attachments enable row level security;

revoke all on public.article_attachments
from public, anon, authenticated;

grant select on public.article_attachments to anon, authenticated;

grant insert,
update,
delete on public.article_attachments to authenticated;

create policy admin_manage on public.article_attachments for all to authenticated using (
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

create policy read_attachments on public.article_attachments for
select to anon, authenticated using (
        exists (
            select 1
            from public.articles a
            where
                a.id = article_id
        )
    );

commit;