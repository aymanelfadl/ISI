import seed from '@mock/news.json';

export type Status = 'Publiée' | 'Brouillon' | 'Programmée' | 'Archivée';
export interface Article {
  id: string;
  title: string;
  category: string;
  author: string;
  excerpt: string;
  body: string;
  image: string;
  attachments: File[];
  lead: boolean;
  date: string;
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
  return article.start
    ? new Date(article.start).toLocaleDateString('fr-FR', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : article.date;
}
export function blank(): Article {
  return {
    id: crypto.randomUUID(),
    title: '',
    category: 'Annonce',
    author: 'Master ISI',
    excerpt: '',
    body: '',
    image: '',
    attachments: [],
    lead: false,
    date: '',
    start: '',
    end: '',
    state: 'draft',
  };
}
export const initialArticles: Article[] = seed.map((n) => ({
  id: n.slug,
  title: n.title,
  category: n.category,
  author: n.author,
  excerpt: n.excerpt,
  image: n.image,
  body: n.blocks
    .map((b) => {
      const tag = b.type === 'h2' ? 'h2' : b.type === 'li' ? 'li' : 'p';
      const text = b.text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
      return tag === 'li'
        ? '<ul><li>' + text + '</li></ul>'
        : '<' + tag + '>' + text + '</' + tag + '>';
    })
    .join('')
    .replaceAll('</ul><ul>', ''),
  attachments: [],
  lead: n.lead,
  date: n.date,
  start: '',
  end: '',
  state: n.category === 'Archives' ? 'archived' : 'published',
}));
export const categories = [
  ...new Set(['Annonce', 'Admission', 'Événement', ...seed.map((n) => n.category)]),
];
export const normalize = (text: string) =>
  text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim();
