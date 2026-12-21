import { inject, InjectionToken, isDevMode, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { contentUrl, expiresAt, type Scope, type PageScope } from './scopes';
import type { publishedContent } from './public-content';

export type PublicContent = Awaited<ReturnType<typeof publishedContent>>;
export type HomeFeed = Pick<
  PublicContent,
  'homeNews' | 'homeReviews' | 'homePartners' | 'failures'
>;
export const PUBLIC_CONTENT = new InjectionToken<PublicContent>('Published Supabase content');

// Route components and their descendants see their resolved page, while the persistent
// header and footer keep the original navigation and contact information.
export const pageContentProvider = {
  provide: PUBLIC_CONTENT,
  useFactory: (): PublicContent => {
    const page = inject(ActivatedRoute, { optional: true })?.snapshot.data['content'];
    return page ?? inject(PUBLIC_CONTENT, { skipSelf: true });
  },
};

async function readPage(scope: Scope, slug?: string): Promise<PublicContent | HomeFeed> {
  if (!isDevMode()) {
    try {
      const response = await fetch(contentUrl(scope, slug), {
        signal: AbortSignal.timeout(8000),
      });
      if (response.ok && response.headers.get('content-type')?.includes('application/json')) {
        const page = await response.json();
        return { ...page, failures: new Set<string>(page.failures) };
      }
    } catch {
      // The static build also works without a Worker, or if the edge request failed.
    }
  }
  const [{ publishedContent }, db] = await Promise.all([
    import('./public-content'),
    import('./client').then(({ publicClient }) => publicClient()),
  ]);
  return publishedContent(db, scope, slug);
}

// Bootstrap, canMatch, the title resolver and the page resolver share a single
// request. Never keep a page's signed links indefinitely in an open browser.
export class PublishedPages {
  readonly feedFailures = signal(new Set<string>());
  private readonly pages = new Map<
    string,
    { until: number; value: Promise<PublicContent | HomeFeed> }
  >();

  get(scope: 'feed'): Promise<HomeFeed>;
  get(scope: PageScope, slug?: string): Promise<PublicContent>;
  get(scope: Scope, slug?: string): Promise<PublicContent | HomeFeed> {
    const url = contentUrl(scope, slug);
    const now = Date.now();
    for (const [key, entry] of this.pages) if (entry.until <= now) this.pages.delete(key);
    const cached = this.pages.get(url);
    if (cached) return cached.value;
    // Share slow in-flight reads too. Start the reuse period when the result arrives.
    const entry = { until: Infinity, value: readPage(scope, slug) };
    this.pages.set(url, entry);
    entry.value.then(
      (page) => {
        const stories = 'news' in page ? page.news : page.homeNews;
        entry.until = expiresAt(stories, Date.now() + 15000);
      },
      () => this.pages.delete(url),
    );
    return entry.value;
  }
}

export function resolveContent(scope: PageScope, slug?: string) {
  const pages = inject(PublishedPages, { optional: true });
  return pages ? pages.get(scope, slug) : Promise.resolve(inject(PUBLIC_CONTENT));
}
