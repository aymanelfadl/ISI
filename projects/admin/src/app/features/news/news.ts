import { formatEventDate } from '@shared/supabase/articles';

export type Status = 'Publiée' | 'Brouillon' | 'Programmée' | 'Archivée';
export interface Article {
  id: string;
  title: string;
  category: string;
  author: string;
  excerpt: string;
  body: string;
  image: string;
  slug?: string;
  headline?: string | null;
  icon?: string | null;
  display_date?: string | null;
  date_precision?: string | null;
  position?: number | null;
  home_position?: number | null;
  homepage?: boolean;
  coverId?: string;
  attachments: (File | import('@shared/supabase/media').Attachment)[];
  lead: boolean;
  start: string;
  end: string;
  state: 'draft' | 'published' | 'archived';
}
export function status(article: Article, now: number): Status {
  if (article.state === 'draft') return 'Brouillon';
  if (article.state === 'archived' || (article.end && Date.parse(article.end) <= now))
    return 'Archivée';
  return article.start && Date.parse(article.start) > now ? 'Programmée' : 'Publiée';
}
export function dateLabel(article: Article) {
  if (article.display_date) return formatEventDate(article.display_date, article.date_precision);
  return article.start
    ? new Date(article.start).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : '';
}
export function blank(): Article {
  return {
    id: crypto.randomUUID(),
    title: '',
    category: '',
    author: '',
    excerpt: '',
    body: '',
    image: '',
    attachments: [],
    lead: false,
    start: '',
    end: '',
    state: 'draft',
  };
}
export const normalize = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
