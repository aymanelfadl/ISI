begin;
-- Keep category, headline and attachment order consistent even if a write fails.
create or replace function public.save_article(story jsonb, files uuid[]) returns void
language plpgsql security invoker set search_path = ''
as $$
declare
  article_key uuid := (story->>'id')::uuid;
  category_key uuid;
begin
  if not isi_private.is_admin() then
    raise insufficient_privilege;
  end if;
  insert into public.news_categories(name) values (story->>'category')
    on conflict (name) do update set name = excluded.name returning id into category_key;

  if (story->>'lead')::boolean then
    update public.articles set lead = false where lead and id <> article_key;
  end if;
  insert into public.articles (id, slug, title, category_id, author, excerpt, body_html,
    cover_id, lead, homepage, state, publish_at, archive_at,
    headline, icon, display_date, date_precision, position, home_position)
  values (article_key, story->>'slug', story->>'title', category_key, story->>'author',
    story->>'excerpt', story->>'body', (story->>'cover_id')::uuid, (story->>'lead')::boolean,
    coalesce((story->>'homepage')::boolean,true), story->>'state',
    coalesce((story->>'publish_at')::timestamptz,now()), (story->>'archive_at')::timestamptz,
    nullif(btrim(story->>'headline'),''), nullif(story->>'icon',''), (story->>'display_date')::date,
    story->>'date_precision', (story->>'position')::integer, (story->>'home_position')::integer)
  on conflict (id) do update set
    title=excluded.title, category_id=excluded.category_id, author=excluded.author,
    excerpt=excluded.excerpt, body_html=excluded.body_html, cover_id=excluded.cover_id,
    lead=excluded.lead, homepage=excluded.homepage, state=excluded.state, publish_at=excluded.publish_at,
    archive_at=excluded.archive_at,
    -- Older Admin builds omit these fields. An explicit null clears the value.
    headline=case when story ? 'headline' then excluded.headline else articles.headline end,
    icon=case when story ? 'icon' then excluded.icon else articles.icon end,
    display_date=case when story ? 'display_date' then excluded.display_date else articles.display_date end,
    date_precision=case when story ? 'date_precision' then excluded.date_precision else articles.date_precision end,
    position=case when story ? 'position' then excluded.position else articles.position end,
    home_position=case when story ? 'home_position' then excluded.home_position else articles.home_position end;

  delete from public.article_attachments where article_id=article_key;
  insert into public.article_attachments(article_id,asset_id,position)
    select article_key, file_id, ordinality from unnest(files) with ordinality as f(file_id,ordinality);
end
$$;
revoke all on function public.save_article(jsonb,uuid[]) from public, anon;
grant execute on function public.save_article(jsonb,uuid[]) to authenticated;
commit;
