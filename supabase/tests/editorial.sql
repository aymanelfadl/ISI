-- Run as the migration owner in a disposable development database.
begin;
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000011');
insert into isi_private.admins(user_id) values ('00000000-0000-4000-8000-000000000011');
insert into public.promotions(start_year,published) values (2996,false);
insert into public.students(name,promotion_id,published)
  select 'Private roster',id,true from public.promotions where start_year=2996;
insert into public.testimonials(student_id,review,published)
  select id,'test-linked',true from public.students where name='Private roster';

-- Use real anonymous and authenticated roles, including the existing admin guard.
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000011';
insert into public.site_pages(key,browser_title,nav_label,nav_icon,heading)
values ('home','Home','Home','house','Home'), ('enseignants','Team','Team','users','Team'),
       ('programme','Programme','Programme','books','Programme') on conflict (key) do nothing;
insert into public.assets(path,name,mime_type) values
  ('editorial-test/photo','Photo','image/webp'), ('editorial-test/portrait','Portrait','image/webp');
update public.teachers set coordinator=false where coordinator;
insert into public.teachers(name,role,coordinator,published) values ('Test speaker','Coordinator',true,true);
insert into public.site_sections(key,page_key,heading,body,image_id,speaker_id,primary_label,primary_page_key)
  select 'home.faculty','home','Team','Test quote',a.id,t.id,'Team','enseignants'
  from public.assets a cross join public.teachers t
  where a.path='editorial-test/photo' and t.name='Test speaker'
  on conflict (key) do update set body=excluded.body,image_id=excluded.image_id,speaker_id=excluded.speaker_id,
    primary_page_key=excluded.primary_page_key,primary_label=excluded.primary_label,published=false;
insert into public.site_sections(key,page_key,heading,body,image_id)
  select 'home.notebook','home','Notebook','Cover',id from public.assets where path='editorial-test/photo'
  on conflict (key) do update set image_id=excluded.image_id,body=excluded.body,published=false;
insert into public.notebook_entries(key,name,caption,contribution,language,signature,quote_lines,source_url,
  credit,portrait_id,portrait_credit,portrait_url,license_label,diagram_key,position,published)
select 'test-entry','Example','Caption','Work','fr','Name',array['Line'],'https://example.org',
  'Source',id,'Credit','https://example.org','License','network',0,true from public.assets
  where path='editorial-test/portrait';
insert into public.site_sections(key,page_key,heading) values ('programme.facts','programme','Facts')
  on conflict (key) do update set published=false;
insert into public.programme_items(key,kind,label,value,icon,position,published)
  values ('test-fact','fact','Duration','2 years','calendar',0,true);
insert into public.modules(name,teacher_id,semester_id,published)
  select 'Test assignment',id,1,true from public.teachers where name='Test speaker';
insert into public.module_lessons(module_id,heading,definition,diagram_key,labels,published)
  select id,'Test lesson','Definition','steps','["A","B","C"]',true
  from public.modules where name='Test assignment';

do $$
begin
  begin
    insert into public.teachers(name,role,coordinator,published) values ('Other','Teacher',true,true);
    raise exception 'duplicate coordinator allowed';
  exception when unique_violation then null; end;
  begin
    update public.site_sections set details='{"unexpected":true}' where key='home.faculty';
    raise exception 'invalid section details accepted';
  exception when check_violation then null; end;
  begin
    update public.site_sections set body='  ',published=true where key='home.faculty';
    raise exception 'blank quote published';
  exception when check_violation then null; end;
  begin
    update public.module_lessons set labels='["Incomplete"]' where heading='Test lesson';
    raise exception 'incompatible chalk labels accepted';
  exception when check_violation then null; end;
  begin
    insert into public.testimonials(review,published) values ('No attribution',true);
    raise exception 'missing attribution allowed';
  exception when check_violation then null; end;
  begin
    update public.testimonials set student_id=null,byline_name='Byline',byline_year=2020
      where review='test-linked';
    raise exception 'linked story converted while live';
  exception when check_violation then null; end;
end $$;

insert into public.testimonials(byline_name,byline_year,review,published)
  values ('Graduate',2020,'test-independent',true), ('Draft',2020,'test-draft',false);

-- Save through the actual RPC, then simulate an older Admin payload on update.
do $$
declare
  article_id uuid := gen_random_uuid();
  payload jsonb := jsonb_build_object('id',article_id,'slug','editorial-test','title','Long title',
    'category','Test','author','Editor','body','<p>Body</p>','state','published','lead',false,'homepage',true);
begin
  perform public.save_article(payload || '{"headline":"Short","icon":"books","position":1,
    "home_position":0,"display_date":"2025-03-01","date_precision":"month"}'::jsonb,'{}');
  perform public.save_article(payload || '{"homepage":false}'::jsonb,'{}');
  if not exists(select from public.articles where id=article_id and not homepage and headline='Short'
    and icon='books' and position=1 and home_position=0 and date_precision='month'
    and display_date=date '2025-03-01') then raise exception 'old Admin lost presentation data'; end if;
  perform public.save_article(payload || '{"headline":"Revised","home_position":2}'::jsonb,'{}');
  if not exists(select from public.articles where id=article_id and homepage and headline='Revised'
    and home_position=2) then raise exception 'article update failed'; end if;
end $$;

set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000012';
do $$
begin
  if exists(select from public.site_sections where key='home.faculty') then raise exception 'draft leak'; end if;
  begin
    insert into public.programme_items(key,kind,label,icon,position) values ('invalid','career','X','books',0);
    raise exception 'non-admin insert allowed';
  exception when insufficient_privilege then null; end;
  update public.site_pages set heading='No' where key='home';
  if found then raise exception 'non-admin edit allowed'; end if;
  begin
    perform public.save_article('{}','{}');
    raise exception 'non-admin RPC allowed';
  exception when insufficient_privilege then null; end;
end $$;

set local role anon;
do $$
begin
  if exists(select from public.assets where path like 'editorial-test/%')
    or exists(select from public.programme_items where key='test-fact')
    or exists(select from public.notebook_entries where key='test-entry')
    or exists(select from public.testimonials where review in ('test-linked','test-draft'))
    or not exists(select from public.testimonials where review='test-independent')
    or not exists(select from public.module_lessons where heading='Test lesson')
    then raise exception 'incorrect draft or attribution visibility'; end if;
end $$;

set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000011';
update public.site_sections set published=true where key in ('home.faculty','home.notebook','programme.facts');
update public.promotions set published=true where start_year=2996;

set local role anon;
do $$
begin
  if not exists(select from public.site_sections where body='Test quote')
    or not exists(select from public.testimonials where review='test-linked')
    or not exists(select from public.programme_items where key='test-fact')
    or not exists(select from public.notebook_entries where key='test-entry')
    or (select count(*) from public.assets where path like 'editorial-test/%')<>2
    then raise exception 'published dependencies missing'; end if;
end $$;

set local role authenticated;
update public.teachers set coordinator=false where name='Test speaker';
update public.modules set published=false where name='Test assignment';
set local role anon;
do $$ begin
  if exists(select from public.site_sections where key='home.faculty')
    or exists(select from public.module_lessons where heading='Test lesson')
    or not exists(select from public.assets where path='editorial-test/photo')
    then raise exception 'stale attribution or lost shared image'; end if;
end $$;

set local role authenticated;
update public.site_sections set published=false where key='home.notebook';
set local role anon;
do $$ begin
  if exists(select from public.assets where path like 'editorial-test/%')
    then raise exception 'withdrawn media still visible'; end if;
end $$;
rollback;

-- Coordinator handover must revoke the previous attribution without deleting its text.
begin;
insert into auth.users(id) values ('00000000-0000-4000-8000-000000000011');
insert into isi_private.admins(user_id) values ('00000000-0000-4000-8000-000000000011');
update public.teachers set coordinator=false where coordinator;
insert into public.site_pages(key,browser_title,nav_label,nav_icon,heading)
  values ('home','Home','Home','house','Home'), ('enseignants','Team','Team','users','Team')
  on conflict (key) do nothing;
insert into public.teachers(name,role,coordinator,published) values ('Initial speaker','Teacher',true,true);
insert into public.assets(path,name,mime_type) values ('editorial-test/quote','Quote','image/webp');
insert into public.site_sections(key,page_key,heading,body,speaker_id,image_id,primary_label,primary_page_key,published)
select 'home.faculty','home','Team','Retain me',t.id,a.id,'More','enseignants',true
  from public.teachers t cross join public.assets a where t.coordinator and t.published and a.path='editorial-test/quote'
  on conflict(key) do update set speaker_id=excluded.speaker_id, image_id=excluded.image_id,
  heading=excluded.heading,body=excluded.body,primary_label=excluded.primary_label,primary_page_key=excluded.primary_page_key,published=true;
set local role authenticated;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000012';
do $$ begin
  begin
    perform public.save_coordinator('{}',null);
    raise exception 'non-admin promoted a teacher';
  exception when insufficient_privilege then null; end;
end $$;
set local request.jwt.claim.sub = '00000000-0000-4000-8000-000000000011';
do $$
declare prior uuid; replacement uuid;
begin
  select id into prior from public.teachers where coordinator and published;
  begin
    perform public.save_coordinator('{"name":"","role":"Teacher"}',prior);
    raise exception 'bad input accepted';
  exception when check_violation then null; end;
  replacement := public.save_coordinator('{"name":"Replacement","role":"Teacher"}',prior);
  if not exists(select from public.teachers where id=replacement and coordinator and published)
    or exists(select from public.teachers where id=prior and coordinator)
    or not exists(select from public.site_sections where key='home.faculty' and body='Retain me'
      and not published and speaker_id is null) then raise exception 'handover failed'; end if;
  begin
    perform public.save_coordinator('{"name":"Stale","role":"Teacher"}',prior);
    raise exception 'stale update accepted';
  exception when serialization_failure then null; end;
end $$;
rollback;
