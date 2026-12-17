import { writeFileSync } from 'node:fs';

// Angular bundles only these two public settings. Never copy the environment wholesale.
const url = process.env.SUPABASE_URL || '';
const key = process.env.SUPABASE_PUBLISHABLE_KEY || '';
if ((url || key) && (!/^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url) || !key.startsWith('sb_publishable_'))) {
  throw new Error('Expected SUPABASE_URL and a Supabase publishable key.');
}
writeFileSync('src/app/shared/supabase/config.generated.ts',
  'export const config = ' + JSON.stringify({ url, key }) + ';\n');
