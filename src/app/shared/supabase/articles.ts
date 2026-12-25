import type { SupabaseClient } from '@supabase/supabase-js';
import type { Scope } from './scopes';
import { signMedia, type Asset } from './media';

export function formatEventDate(day: string, precision?: string | null) {
  // The editor stores a calendar date, independent of the visitor's time zone.
  return new Date(day).toLocaleDateString('fr-FR', {
    day: precision === 'month' ? undefined : 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

interface Row {
  id: string;
  title: string;
  headline?: string | null;
  icon?: string | null;
  display_date?: string | null;
  date_precision?: 'day' | 'month' | null;
  position?: number | null;
  home_position?: number | null;
  slug: string;
  author: string;
  excerpt: string | null;
  body_html: string;
  category: { name: string };
  state: 'draft' | 'archived' | 'published';
  lead: boolean;
  homepage: boolean;
  publish_at: string;
  archive_at: string | null;
  cover: Asset | null;
  article_attachments: { position: number; asset: Asset }[];
}

const summary = `id,title,headline,icon,display_date,date_precision,position,home_position,
  slug,state,homepage,publish_at,archive_at,category:news_categories(name),
  cover:assets!articles_cover_id_fkey(id,path,name,alt_text)`;
const full = `*,category:news_categories(name),cover:assets!articles_cover_id_fkey(id,path,name,alt_text),
  article_attachments(position,asset:assets(id,path,name))`;

// The editor needs full records. Public cards only need metadata. On the reader
// route fetch the selected body and attachments alongside the ordered index.
export async function readArticles(
  db: SupabaseClient,
  sources?: Record<string, string>,
  scope?: Scope,
  slug?: string,
) {
  const detail =
    scope === 'article' && slug
      ? db.from('articles').select(full).eq('slug', slug).maybeSingle<Row>()
      : null;
  const [index, selected] = await Promise.all([readIndex(db, scope), detail]);
  if (selected?.error) throw selected.error;
  if (scope === 'article' && !selected?.data) return [];
  const data = index.map((row) => {
    const story = selected?.data && row.id === selected.data.id ? selected.data : row;
    return {
      ...story,
      article_attachments: story.article_attachments ?? [],
      cover: scope === 'article' && row.slug !== slug ? null : story.cover,
    };
  });
  const url = await signMedia(
    db,
    data.flatMap((row) => [row.cover, ...row.article_attachments.map((a) => a.asset)]),
    sources,
  );
  return data.map((row) => ({
    ...row,
    category: row.category.name,
    excerpt: row.excerpt ?? '',
    image: url(row.cover),
    attachments: row.article_attachments
      .sort((a, b) => a.position - b.position)
      .map(({ asset }) => ({ id: asset.id, name: asset.name, url: url(asset) })),
  }));
}

async function readIndex(db: SupabaseClient, scope?: Scope) {
  const data: Row[] = [];
  for (;;) {
    const query = db
      .from('articles')
      .select(scope ? summary : full, { count: 'exact' })
      .order('publish_at', { ascending: false })
      .order('id')
      .range(data.length, data.length + 499);
    if (scope === 'feed') query.eq('homepage', true);
    const { data: page, error, count } = await query.returns<Row[]>();
    if (error) throw error;
    data.push(...page);
    if (!page.length || data.length >= (count ?? Infinity)) break;
  }
  return data;
}
