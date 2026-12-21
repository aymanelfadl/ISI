import { beforeEach, afterEach, it, expect, vi } from 'vitest';
import worker from './worker.js';
import { editorFetch } from './src/app/shared/supabase/client';
import { pageRequest } from './src/app/shared/supabase/scopes';

vi.mock('./src/app/shared/supabase/config.generated', () => ({
  config: { url: 'https://test.supabase.co', key: 'sb_publishable_test' },
}));

const origin = 'https://example.org';
let edge, requests, tables, admin;
const request = (path, init = {}) =>
  worker.fetch(new Request(origin + '/api/content/' + path, init), {}, { waitUntil: () => {} });

beforeEach(() => {
  edge = new Map();
  requests = [];
  tables = {};
  admin = false;
  vi.stubGlobal('caches', {
    default: {
      match: async (key) => edge.get(key.url)?.clone(),
      put: async (key, value) => edge.set(key.url, value),
      delete: async (key) => edge.delete(key.url),
    },
  });
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input, init) => {
      const url = new URL(input);
      requests.push({ url, init });
      if (url.pathname.endsWith('/rpc/is_admin')) return Response.json(admin);
      const table = url.pathname.split('/').pop();
      const data = tables[table] ?? [];
      if (data instanceof Response) return data;
      return Response.json(data, { headers: { 'content-range': '0-0/' + data.length } });
    }),
  );
});

afterEach(() => vi.unstubAllGlobals());

it('starts only the selected page, reuses public responses and ignores visitor credentials', async () => {
  const res = await request('contact', {
    headers: { Authorization: 'Bearer visitor', Cookie: 'editor=1' },
  });
  expect(res.headers.get('x-content-cache')).toBe('MISS');
  expect(res.headers.get('cache-control')).toContain('no-store');
  expect(requests.map((r) => r.url.pathname.split('/').pop()).sort()).toEqual([
    'contact',
    'site_links',
    'site_pages',
    'site_sections',
  ]);
  for (const { init } of requests) {
    expect(init.headers.get('Authorization')).not.toContain('visitor');
    expect(init.headers.get('Cookie')).toBeNull();
  }
  const hit = await request('contact');
  expect(hit.headers.get('x-content-cache')).toBe('HIT');
  expect(await hit.json()).toEqual(await res.json());
  expect(requests).toHaveLength(4);
  expect((await request('students')).status).toBe(404);
});

it('leaves articles, reviews, rosters, admission and lessons out of the home request', async () => {
  const home = await request('home');
  expect((await home.json()).failures).toEqual([]);
  expect(requests.map((r) => r.url.pathname.split('/').pop()).sort()).toEqual([
    'contact',
    'modules',
    'notebook_entries',
    'site_links',
    'site_pages',
    'site_sections',
    'teachers',
    'tracks',
  ]);
  requests = [];
  await request('feed');
  expect(requests.map((r) => r.url.pathname.split('/').pop()).sort()).toEqual([
    'articles',
    'employers',
    'testimonials',
  ]);
  const query = requests.find((r) => r.url.pathname.endsWith('/articles')).url.searchParams;
  expect(query.get('select')).not.toMatch(/body_html|article_attachments|\*/);
  expect(query.get('homepage')).toBe('eq.true');
});

it('does not cache incomplete pages, signed media, rosters or article details', async () => {
  tables.contact = new Response(null, { status: 403 });
  const failed = await request('contact');
  expect((await failed.json()).failures).toContain('contact');
  tables.contact = [];
  tables.site_links = [
    { key: 'link', url: 'https://test.supabase.co/storage/v1/object/sign/file' },
  ];
  expect((await request('home')).headers.get('x-content-cache')).toBe('BYPASS');
  tables.site_links = [];
  expect((await request('promotions')).headers.get('x-content-cache')).toBe('BYPASS');
  expect((await request('article?slug=story')).headers.get('x-content-cache')).toBe('BYPASS');
  expect(edge.size).toBe(0);
});

it('expires cached news before the earliest scheduled archive', async () => {
  const now = Date.now();
  tables.articles = [
    {
      id: 'story',
      title: 'Story',
      slug: 'story',
      category: { name: 'News' },
      homepage: true,
      state: 'published',
      publish_at: new Date(now - 60000).toISOString(),
      archive_at: new Date(now + 9000).toISOString(),
      cover: null,
    },
  ];
  const feed = await request('feed');
  expect((await feed.json()).homeNews).toHaveLength(1);
  const cached = [...edge.values()][0];
  expect(cached.headers.get('cache-control')).toMatch(/^public, max-age=[1-9]$/);
});

it('preloads the correct public page on navigation and leaves the admin entry alone', async () => {
  const env = { ASSETS: { fetch: async () => new Response('app') } };
  const navigate = (path) =>
    worker.fetch(new Request(origin + path, { headers: { Accept: 'text/html' } }), env, {});
  expect((await navigate('/actualites/dipl%C3%B4me')).headers.get('link')).toBe(
    '</api/content/article?slug=dipl%C3%B4me>; rel=preload; as=fetch; crossorigin',
  );
  expect((await navigate('/admin/')).headers.has('link')).toBe(false);
  expect((await navigate('/admin')).status).toBe(308);
  expect(requests).toHaveLength(0);
});

it('invalidates only after Supabase confirms the editor is an admin', async () => {
  await request('contact');
  const init = { method: 'POST', headers: { Origin: origin, Authorization: 'Bearer editor' } };
  expect((await request('invalidate', { method: 'POST' })).status).toBe(403);
  expect((await request('invalidate', init)).status).toBe(403);
  expect(edge.size).toBe(1);
  admin = true;
  expect((await request('invalidate', init)).status).toBe(204);
  expect(edge.size).toBe(0);
  expect(requests.at(-1).url.pathname).toBe('/rest/v1/rpc/is_admin');
});

it('notifies the Worker only on successful admin writes', async () => {
  vi.stubGlobal('location', new URL(origin + '/admin/'));
  const call = vi.fn(async () => new Response(null, { status: 200 }));
  vi.stubGlobal('fetch', call);
  const url = 'https://test.supabase.co/rest/v1/site_sections';
  const init = { method: 'PATCH', headers: { Authorization: 'Bearer editor' } };
  await editorFetch(url, init);
  expect(call).toHaveBeenLastCalledWith(
    '/api/content/invalidate',
    expect.objectContaining({ method: 'POST', headers: { authorization: 'Bearer editor' } }),
  );
  call.mockClear();
  await editorFetch(url, { ...init, method: 'GET' });
  call.mockResolvedValueOnce(new Response(null, { status: 403 }));
  await editorFetch(url, init);
  expect(call).toHaveBeenCalledTimes(2);
});

it('normalizes article links and recognizes only public routes', () => {
  expect(pageRequest('/')).toEqual(['home']);
  expect(pageRequest('/contact/')).toEqual(['contact']);
  expect(pageRequest('/feed')).toEqual(['error']);
  expect(pageRequest('/actualites/dipl%C3%B4me')).toEqual(['article', 'diplôme']);
  expect(pageRequest('/actualites/missing/other')).toEqual(['error']);
});
