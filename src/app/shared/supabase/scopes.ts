// Keep this list closed. Neither a URL nor the browser can supply a table or query.
const common = ['site_pages', 'site_sections', 'site_links', 'contact'];
const curriculum = ['teachers', 'modules', 'tracks'];
export const pageSources = {
  home: [...common, ...curriculum, 'notebook_entries'],
  feed: ['articles', 'testimonials', 'employers'],
  programme: [...common, ...curriculum, 'semesters', 'programme_items'],
  enseignants: [...common, ...curriculum, 'semesters', 'module_lessons'],
  admission: [...common, 'admission_faq', 'admission_items'],
  actualites: [...common, 'articles'],
  article: [...common, 'articles'],
  alumni: [...common, 'testimonials'],
  promotions: [...common, 'promotions'],
  contact: common,
  error: common,
};
export type Scope = keyof typeof pageSources;
export type PageScope = Exclude<Scope, 'feed'>;

export function pageRequest(path: string): [PageScope, string?] {
  const [page, slug, extra] = path.replace(/^\/+|\/+$/g, '').split('/');
  if (!page) return ['home'];
  if (page === 'actualites' && slug && !extra) {
    try {
      return ['article', decodeURIComponent(slug)];
    } catch {
      return ['error'];
    }
  }
  if (slug || !Object.hasOwn(pageSources, page) || ['feed', 'article', 'home'].includes(page))
    return ['error'];
  return [page as PageScope];
}

export function contentUrl(scope: Scope, slug?: string) {
  return '/api/content/' + scope + (slug ? '?slug=' + encodeURIComponent(slug) : '');
}

// A return visit must not reuse a story past its scheduled archive time.
export function expiresAt(stories: { archive_at: string | null }[], latest: number) {
  return stories.reduce(
    (until, story) => (story.archive_at ? Math.min(until, Date.parse(story.archive_at)) : until),
    latest,
  );
}
