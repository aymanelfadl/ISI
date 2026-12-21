import { config } from './config.generated';

export const configured = Boolean(config.url && config.key);

// Invalidate only after a successful editor write. The server verifies is_admin
// separately; failure here must never turn a committed save into a failed save.
export async function editorFetch(input: RequestInfo | URL, init?: RequestInit) {
  const response = await fetch(input, init);
  const url = new URL(input instanceof Request ? input.url : input.toString(), location.href);
  if (
    response.ok &&
    location.pathname.startsWith('/admin/') &&
    url.origin === new URL(config.url).origin &&
    url.pathname.startsWith('/rest/v1/') &&
    url.pathname !== '/rest/v1/rpc/is_admin' &&
    ['POST', 'PATCH', 'PUT', 'DELETE'].includes(init?.method ?? 'GET')
  ) {
    const authorization = new Headers(init?.headers).get('authorization');
    if (authorization?.startsWith('Bearer ')) {
      void fetch('/api/content/invalidate', {
        method: 'POST',
        headers: { authorization },
        redirect: 'error',
        keepalive: true,
      }).catch(() => {
        /* The edge cache also expires automatically. */
      });
    }
  }
  return response;
}

async function connect(admin: boolean) {
  if (!configured) throw new Error('Configuration Supabase absente.');
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(config.url, config.key, {
    global: admin ? { fetch: editorFetch } : {},
    auth: {
      persistSession: admin,
      autoRefreshToken: admin,
      detectSessionInUrl: false,
      storageKey: admin ? 'isi-admin-auth' : 'isi-public',
    },
  });
}

// Even on the same origin, visitors must never read drafts through a saved admin session.
let visitor: ReturnType<typeof connect> | undefined;
let editor: ReturnType<typeof connect> | undefined;
export const publicClient = () => (visitor ??= connect(false));
export const adminClient = () => (editor ??= connect(true));
