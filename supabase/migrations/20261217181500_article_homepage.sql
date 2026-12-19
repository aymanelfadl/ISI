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
    cover_id, lead, homepage, state, publish_at, archive_at)
  values (article_key, story->>'slug', story->>'title', category_key, story->>'author',
    story->>'excerpt', story->>'body', (story->>'cover_id')::uuid, (story->>'lead')::boolean,
    coalesce((story->>'homepage')::boolean,true), story->>'state',
    coalesce((story->>'publish_at')::timestamptz,now()), (story->>'archive_at')::timestamptz)
  on conflict (id) do update set
    title=excluded.title, category_id=excluded.category_id, author=excluded.author,
    excerpt=excluded.excerpt, body_html=excluded.body_html, cover_id=excluded.cover_id,
    lead=excluded.lead, homepage=excluded.homepage, state=excluded.state, publish_at=excluded.publish_at,
    archive_at=excluded.archive_at;

  delete from public.article_attachments where article_id=article_key;
  insert into public.article_attachments(article_id,asset_id,position)
    select article_key, file_id, ordinality from unnest(files) with ordinality as f(file_id,ordinality);
end
$$;
revoke all on function public.save_article(jsonb,uuid[]) from public, anon;
grant execute on function public.save_article(jsonb,uuid[]) to authenticated;
commit;
