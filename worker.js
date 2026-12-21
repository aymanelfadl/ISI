import { createClient } from '@supabase/supabase-js';
import { config } from './src/app/shared/supabase/config.generated';
import { publishedContent } from './src/app/shared/supabase/public-content';
import { contentUrl, pageRequest, pageSources } from './src/app/shared/supabase/scopes';

// The cache is local to each Cloudflare data center. Bound the lifetime even if
// an editor publishes in another region or changes content outside the dashboard.
const ttl = 30;
const cacheKey = (origin, scope) => new Request(origin + '/_published/v1/' + scope);

function json(body, status) {
  return new Response(body, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Content-Cache': status,
    },
  });
}

async function readContent(url, ctx) {
  const scope = url.pathname.slice('/api/content/'.length);
  if (!Object.hasOwn(pageSources, scope)) return new Response(null, { status: 404 });
  const slug = url.searchParams.get('slug');
  if (scope === 'article' && !slug) return new Response(null, { status: 400 });
  const cacheable = scope !== 'article' && scope !== 'promotions';
  const key = cacheKey(url.origin, scope);
  if (cacheable) {
    const hit = await caches.default.match(key);
    if (hit) return json(hit.body, 'HIT');
  }

  // Never forward cookies, access tokens or visitor-supplied query parameters.
  const db = createClient(config.url, config.key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const page = await publishedContent(db, scope, scope === 'article' ? slug : undefined);
  const payload =
    scope === 'feed'
      ? { homeNews: page.homeNews, homeReviews: page.homeReviews, homePartners: page.homePartners }
      : page;
  const body = JSON.stringify({ ...payload, failures: [...page.failures] });
  // Don't hold a scheduled story past its archive time or share temporary URLs.
  const expires = page.news.reduce(
    (seconds, story) =>
      story.archive_at
        ? Math.min(seconds, Math.floor((Date.parse(story.archive_at) - Date.now()) / 1000))
        : seconds,
    ttl,
  );
  if (
    !cacheable ||
    page.failures.size ||
    expires < 1 ||
    body.includes('/storage/v1/object/sign/')
  ) {
    return json(body, 'BYPASS');
  }
  ctx.waitUntil(
    caches.default.put(
      key,
      new Response(body, {
        headers: {
          'Cache-Control': 'public, max-age=' + expires,
          'Content-Type': 'application/json',
        },
      }),
    ),
  );
  return json(body, 'MISS');
}

async function invalidate(request, url) {
  const token = request.headers.get('Authorization');
  if (!token?.startsWith('Bearer ') || request.headers.get('Origin') !== url.origin) {
    return new Response(null, { status: 403 });
  }
  const membership = await fetch(new URL('/rest/v1/rpc/is_admin', config.url), {
    method: 'POST',
    redirect: 'error',
    headers: { apikey: config.key, Authorization: token, 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (!membership.ok || (await membership.json()) !== true)
    return new Response(null, { status: 403 });
  await Promise.all(
    Object.keys(pageSources).map((scope) => caches.default.delete(cacheKey(url.origin, scope))),
  );
  return new Response(null, { status: 204 });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/admin') {
      url.pathname = '/admin/';
      return Response.redirect(url, 308);
    }
    if (url.pathname === '/api/content/invalidate' && request.method === 'POST') {
      return invalidate(request, url);
    }
    if (!['GET', 'HEAD'].includes(request.method)) {
      return new Response(null, { status: 405, headers: { Allow: 'GET, HEAD' } });
    }
    if (url.pathname.startsWith('/api/content/')) {
      if (!config.url || !config.key) return new Response(null, { status: 503 });
      return readContent(url, ctx);
    }
    const navigation = request.headers.get('Accept')?.includes('text/html');
    if (!navigation && !url.pathname.endsWith('/')) return new Response(null, { status: 404 });
    const admin = url.pathname.startsWith('/admin/');
    const page = pageRequest(url.pathname);
    url.pathname = admin ? '/admin/index.html' : '/index.html';
    const html = await env.ASSETS.fetch(new Request(url, request));
    if (admin || request.method !== 'GET') return html;
    const response = new Response(html.body, html);
    response.headers.append(
      'Link',
      '<' + contentUrl(...page) + '>; rel=preload; as=fetch; crossorigin',
    );
    return response;
  },
};
