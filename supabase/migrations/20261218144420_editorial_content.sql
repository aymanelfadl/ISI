begin;

alter table public.teachers add column short_name text;
create unique index teachers_one_public_coordinator on public.teachers (coordinator)
  where coordinator and published;

alter table public.semesters add column subtitle text, add column description text;
alter table public.modules
  add column anchor text unique check (btrim(anchor) <> ''),
  add column legacy_anchors text[] not null default '{}';
alter table public.contact add column footer_address text;
alter table public.employers add column home_position integer check (home_position >= 0);

-- A linked story still requires a visible roster entry. Independent bylines
-- are explicit editorial records, never inferred from a hidden student.
alter table public.testimonials
  alter column student_id drop not null,
  add column byline_name text,
  add column byline_year smallint check (byline_year between 1900 and 9997),
  add column position integer check (position >= 0),
  add column home_position integer check (home_position >= 0),
  add column featured boolean not null default false,
  add constraint testimonial_attribution check (
    (student_id is not null and byline_name is null and byline_year is null)
    or (student_id is null and nullif(btrim(byline_name),'') is not null and byline_year is not null)
  );
create unique index testimonials_one_public_feature on public.testimonials (featured)
  where featured and published;

create function isi_private.review_attribution() returns trigger
language plpgsql security invoker set search_path = '' as $$
begin
  if new.published and (new.student_id,new.byline_name,new.byline_year)
    is distinct from (old.student_id,old.byline_name,old.byline_year) then
    raise exception 'Save a changed attribution as a draft before publishing' using errcode = '23514';
  end if;
  return new;
end
$$;
revoke all on function isi_private.review_attribution() from public, anon, authenticated;
create trigger review_attribution before update on public.testimonials
  for each row execute function isi_private.review_attribution();

alter policy read_testimonials on public.testimonials using (
  published and (student_id is null or exists (
    select 1 from public.students s where s.id = testimonials.student_id
  ))
);

alter table public.articles
  add column headline text check (btrim(headline) <> ''),
  add column icon text check (icon ~ '^[a-z0-9-]+$'),
  add column display_date date,
  add column date_precision text check (date_precision in ('month','day')),
  add column position integer check (position >= 0),
  add column home_position integer check (home_position >= 0),
  add constraint article_date_fields check ((display_date is null) = (date_precision is null));

create table public.site_pages (
  key text primary key check (key in ('home','programme','admission','enseignants',
    'promotions','actualites','alumni','contact')),
  browser_title text not null check (btrim(browser_title) <> ''),
  nav_label text not null check (btrim(nav_label) <> ''),
  nav_icon text not null check (nav_icon ~ '^[a-z0-9-]+$'),
  heading text not null check (btrim(heading) <> ''),
  intro text,
  next_page_key text references public.site_pages,
  next_heading text,
  next_detail text,
  check (next_page_key <> key),
  check (next_page_key is null or nullif(btrim(next_heading),'') is not null)
);

create table public.site_links (
  key text primary key check (key in ('student_portal','university','linkedin','credit')),
  label text not null check (btrim(label) <> ''),
  short_label text,
  url text not null check (url ~ '^https://[^[:space:]/]+(/[^[:space:]]*)?$'),
  published boolean not null default false
);

create table public.site_sections (
  key text primary key check (key in (
    'site.identity','site.faculty_logo','site.master_logo','site.footer_logo',
    'home.hero','home.notebook','home.programme','home.faculty','home.admission',
    'home.news','home.reviews','home.partners','programme.facts','programme.common',
    'programme.careers','admission.eligibility','admission.documents','admission.selection',
    'admission.faq','news.list','news.archive_notice','alumni.feature',
    'promotions.shelf','promotions.cover','contact.campus','contact.hours'
  )),
  page_key text references public.site_pages,
  eyebrow text,
  heading text,
  body text,
  image_id uuid references public.assets on delete restrict,
  speaker_id uuid references public.teachers on delete restrict,
  primary_label text,
  primary_page_key text references public.site_pages,
  secondary_label text,
  secondary_page_key text references public.site_pages,
  details jsonb not null default '{}',
  published boolean not null default false,
  check (page_key is not distinct from case split_part(key,'.',1)
    when 'site' then null when 'news' then 'actualites' else split_part(key,'.',1) end),
  check (key = 'home.faculty' or speaker_id is null),
  check ((primary_page_key is null) = (nullif(btrim(primary_label),'') is null)),
  check ((secondary_page_key is null) = (nullif(btrim(secondary_label),'') is null)),
  check (jsonb_typeof(details) = 'object' and
    details - (case key
      when 'site.identity' then array['faculty','university','faculty_short','university_short','legal','credit']
      when 'home.hero' then array['degree','discover']
      when 'home.notebook' then array['invitation','credits_label','credits_intro']
      when 'promotions.shelf' then array['emphasis','future_start_year']
      when 'promotions.cover' then array['volume_prefix']
      when 'contact.campus' then array['email','phone','address','directions','map']
      when 'contact.hours' then array['week','friday','weekend']
      when 'news.list' then array['read','next','back']
      else array[]::text[] end) = '{}'::jsonb),
  check (not jsonb_path_exists(details, '$.* ? (@.type() != "string")')),
  check (not (details ? 'future_start_year') or details->>'future_start_year' ~ '^[1-9][0-9]{3}$'),
  check (not published or nullif(btrim(heading),'') is not null or
    key in ('site.faculty_logo','site.master_logo','site.footer_logo','alumni.feature','contact.campus')),
  check (not published or key not in ('site.faculty_logo','site.master_logo','site.footer_logo',
    'home.faculty','home.admission','home.notebook','alumni.feature','contact.campus') or image_id is not null),
  check (not published or key not in ('home.programme','home.hero','home.admission','home.notebook',
      'programme.common','promotions.shelf') or nullif(btrim(body),'') is not null),
  check (not published or key <> 'home.faculty' or
    (speaker_id is not null and nullif(btrim(body),'') is not null and primary_page_key = 'enseignants'
     and primary_page_key is not null))
);
create index site_sections_image on public.site_sections(image_id);
create index site_sections_speaker on public.site_sections(speaker_id);
create index site_sections_page on public.site_sections(page_key);

create table public.notebook_entries (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z0-9-]+$'),
  name text not null check (btrim(name) <> ''),
  caption text not null,
  contribution text not null,
  language text not null check (language in ('ar','fr','en')),
  signature text not null,
  quote_lines text[] not null check (cardinality(quote_lines) > 0 and array_position(quote_lines,null) is null),
  source_url text not null check (source_url ~ '^https://[^[:space:]]+$'),
  credit text not null,
  portrait_id uuid not null references public.assets on delete restrict,
  portrait_credit text not null,
  portrait_url text not null check (portrait_url ~ '^https://[^[:space:]]+$'),
  license_label text not null,
  license_url text check (license_url ~ '^https://[^[:space:]]+$'),
  diagram_key text not null check (diagram_key in ('weave','cube','surface','network','circuit')),
  position integer not null check (position >= 0),
  published boolean not null default false
);
create index notebook_portrait on public.notebook_entries(portrait_id);

create table public.programme_items (
  id uuid primary key default gen_random_uuid(),
  key text not null unique check (key ~ '^[a-z0-9-]+$'),
  kind text not null check (kind in ('fact','career')),
  label text not null check (btrim(label) <> ''),
  value text,
  icon text not null check (icon ~ '^[a-z0-9-]+$'),
  position integer not null check (position >= 0),
  published boolean not null default false,
  check (kind <> 'fact' or nullif(btrim(value),'') is not null)
);
create index programme_item_order on public.programme_items(kind,position,id);

create table public.module_lessons (
  module_id uuid primary key references public.modules on delete cascade,
  heading text not null check (btrim(heading) <> ''),
  definition text not null check (btrim(definition) <> ''),
  diagram_key text not null check (diagram_key in ('steps','regression','maths','neural','database',
    'pixels','cloud','distributed','security','routing','microservices','modelling','fullStack',
    'semanticWeb','structures','python','artificialIntelligence','agents')),
  labels jsonb not null check (jsonb_typeof(labels) = 'array' and
    not jsonb_path_exists(labels, '$[*] ? (@.type() != "string")')),
  -- One label for each text placement in the corresponding chalk drawing.
  check (jsonb_array_length(labels) = case diagram_key
    when 'pixels' then 2
    when 'steps' then 3 when 'neural' then 3 when 'routing' then 3 when 'artificialIntelligence' then 3
    when 'structures' then 5 when 'security' then 5 when 'microservices' then 5
    when 'modelling' then 6 when 'semanticWeb' then 6 when 'database' then 8
    else 4 end),
  published boolean not null default false
);

-- Explicit privileges, no default API privileges or cross-table owner bypass.
do $$
declare t text;
begin
  foreach t in array array['site_pages','site_links','site_sections','notebook_entries',
                           'programme_items','module_lessons'] loop
    execute format('alter table public.%I enable row level security',t);
    execute format('revoke all on public.%I from public, anon, authenticated',t);
    execute format('grant select on public.%I to anon, authenticated',t);
    execute format('grant insert,update,delete on public.%I to authenticated',t);
    execute format('create policy admin_manage on public.%I for all to authenticated
      using ((select isi_private.is_admin())) with check ((select isi_private.is_admin()))',t);
  end loop;
end $$;

create policy read_pages on public.site_pages for select to anon, authenticated using (true);
create policy read_links on public.site_links for select to anon, authenticated using (published);
create policy read_sections on public.site_sections for select to anon, authenticated using (
  published and (key <> 'home.faculty' or exists (
    select 1 from public.teachers t where t.id = speaker_id and t.coordinator and t.published
  ))
);
create policy read_notebook on public.notebook_entries for select to anon, authenticated using (
  published and exists (select 1 from public.site_sections where key = 'home.notebook')
);
create policy read_programme_items on public.programme_items for select to anon, authenticated using (
  published and exists (select 1 from public.site_sections
    where key = case kind when 'fact' then 'programme.facts' else 'programme.careers' end)
);
create policy read_lessons on public.module_lessons for select to anon, authenticated using (
  published and exists (select 1 from public.modules m join public.teachers t on t.id = m.teacher_id
    where m.id = module_id)
);

-- Additional SELECT policy combines with the existing article/roster/employer policy.
-- Storage continues to authorize object reads via the visible metadata path.
create policy read_editorial_assets on public.assets for select to anon, authenticated using (
  exists (select 1 from public.site_sections s where s.image_id = assets.id)
  or exists (select 1 from public.notebook_entries n where n.portrait_id = assets.id)
);
commit;
