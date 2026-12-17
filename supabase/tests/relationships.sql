-- Run as the migration owner on a disposable Supabase database.
begin;

insert into
    auth.users (id)
values (
        '00000000-0000-4000-8000-000000000001'
    );

insert into
    isi_private.admins
values (
        '00000000-0000-4000-8000-000000000001'
    );

insert into
    public.assets (path, name, mime_type)
select 'test/' || n, 'test', 'image/webp'
from generate_series(1, 3) n;

insert into
    public.promotions (start_year, published)
values (2997, true),
    (2998, false);

insert into
    public.students (
        name,
        promotion_id,
        photo_id,
        published
    )
select 'test student', p.id, a.id, true
from
    public.promotions p
    join public.assets a on a.path = case
        when p.start_year = 2997 then 'test/1'
        else 'test/2'
    end
where
    p.start_year in (2997, 2998);

insert into public.news_categories (name) values ('test category');

insert into
    public.articles (
        slug,
        title,
        category_id,
        state,
        publish_at,
        archive_at
    )
select
    'test-' || slug,
    'test article',
    id,
    status,
    start_time,
    end_time
from public.news_categories
    cross join (
        values (
                'live', 'published', now(), null::timestamptz
            ), ('draft', 'draft', now(), null), (
                'scheduled', 'published', now() + interval '1 day', null
            ), (
                'expired', 'published', now() - interval '2 days', now() - interval '1 day'
            )
    ) as cases (
        slug, status, start_time, end_time
    )
where
    name = 'test category';

insert into
    public.article_attachments
select a.id, f.id, 0
from public.articles a
    cross join public.assets f
where
    a.slug = 'test-scheduled'
    and f.path = 'test/3';

do $$ begin
  begin
    insert into public.modules(name,semester_id,track_code) values('invalid',1,'sd');
    raise exception 'S1 accepted a track';
  exception when check_violation then null; end;
  begin
    delete from public.promotions where start_year=2997;
    raise exception 'roster deletion allowed';
  exception when restrict_violation or foreign_key_violation then null; end;
end $$;

set local role anon;

do $$ begin
  if (select count(*) from public.articles where title='test article')<>1
     or not exists(select from public.articles where slug='test-live')
     or (select count(*) from public.students where name='test student')<>1
     or (select count(*) from public.assets where path like 'test/%')<>1
     or not exists(select from public.assets where path='test/1')
     or not exists(select from public.promotions where start_year=2997 and end_year=2999)
  then raise exception 'unexpected anonymous visibility'; end if;
end $$;

reset role;

set local role authenticated;

set
    local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';

do $$ begin
  begin
    insert into public.teachers(name,role) values('test','test');
    raise exception 'non-admin write allowed';
  exception when insufficient_privilege then null; end;
  if exists(select from public.articles where slug='test-draft') then raise exception 'draft leaked'; end if;
end $$;

set
    local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000001';

insert into public.teachers (name, role) values ('test', 'test');

insert into
    public.modules (
        name,
        semester_id,
        track_code,
        teacher_id
    )
select 'test module', 3, 'sd', id
from public.teachers
where
    name = 'test';

do $$ begin
  if not exists(select from public.modules m join public.teachers t on m.teacher_id=t.id
    where t.name='test' and m.name='test module' and m.track_code='sd')
  then raise exception 'teacher assignment missing'; end if;
end $$;

delete from public.teachers where name = 'test';

do $$ begin
  if not exists(select from public.modules where name='test module' and teacher_id is null)
  then raise exception 'module lost after teacher removal'; end if;
end $$;

update public.articles
set
    publish_at = now()
where
    slug = 'test-scheduled';

do $$ begin
  if (select count(*) from public.articles where title='test article')<>4 then raise exception 'admin visibility';end if;
end $$;

reset role;

set local role anon;

do $$ begin
  if not exists(select from public.assets where path='test/3') then raise exception 'published attachment hidden';end if;
end $$;

rollback;