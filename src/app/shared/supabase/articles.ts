import type { SupabaseClient } from '@supabase/supabase-js';
import { signMedia, type Asset } from './media';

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

export async function readArticles(db: SupabaseClient, sources?: Record<string, string>) {
  const data: Row[] = [];
  for (;;) {
    const {
      data: page,
      error,
      count,
    } = await db
      .from('articles')
      .select(
        `
    *,
    category:news_categories(name),cover:assets!articles_cover_id_fkey(id,path,name,alt_text),
    article_attachments(position,asset:assets(id,path,name))
   `,
        { count: 'exact' },
      )
      .order('publish_at', { ascending: false })
      .order('id')
      .range(data.length, data.length + 499)
      .returns<Row[]>();
    if (error) throw error;
    data.push(...page);
    if (!page.length || data.length >= (count ?? Infinity)) break;
  }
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
