import { config } from './config.generated';

export const configured = Boolean(config.url && config.key);

async function connect(admin: boolean) {
  if (!configured) throw new Error('Configuration Supabase absente.');
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(config.url, config.key, {
    auth: {
      persistSession: admin, autoRefreshToken: admin, detectSessionInUrl: false,
      storageKey: admin ? 'isi-admin-auth' : 'isi-public'
    },
  });
}

// Even on the same origin, visitors must never read drafts through a saved admin session.
let visitor: ReturnType<typeof connect> | undefined;
let editor: ReturnType<typeof connect> | undefined;
export const publicClient = () => visitor ??= connect(false);
export const adminClient = () => editor ??= connect(true);
