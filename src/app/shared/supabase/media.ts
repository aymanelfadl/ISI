import type { SupabaseClient } from '@supabase/supabase-js';
import { adminClient } from './client';

export interface Asset {
  id: string;
  path: string;
  alt_text?: string | null;
  name: string;
}
export interface Attachment {
  id: string;
  name: string;
  url: string;
}

const signedUrls = new Map<string, { url: string; expiresAt: number }>();

export async function signMedia(client: SupabaseClient, assets: (Asset | null)[]) {
  const paths = [...new Set(assets.flatMap((file) => (file ? [file.path] : [])))];
  const urls = new Map<string, string>();
  const now = Date.now();
  const uncached = paths.filter((path) => {
    const cached = signedUrls.get(path);
    if (!cached || cached.expiresAt <= now) return true;
    urls.set(path, cached.url);
    return false;
  });
  for (let i = 0; i < uncached.length; i += 100) {
    const { data, error } = await client.storage
      .from('isi-media')
      .createSignedUrls(uncached.slice(i, i + 100), 3600);
    if (error) throw error;
    for (const file of data) {
      if (file.path && file.signedUrl) {
        urls.set(file.path, file.signedUrl);
        signedUrls.set(file.path, { url: file.signedUrl, expiresAt: now + 55 * 60_000 });
      }
    }
  }
  return (file: Asset | null) => (file ? (urls.get(file.path) ?? '') : '');
}

export async function uploadMedia(folder: 'students' | 'news' | 'library', source: string | File) {
  const db = await adminClient();
  const file = typeof source === 'string' ? await (await fetch(source)).blob() : source;
  const extensions: Record<string, string> = {
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'application/pdf': 'pdf',
  };
  const extension = extensions[file.type];
  if (!extension || file.size > (extension === 'pdf' ? 10000000 : 5000000))
    throw new Error('Format ou taille non pris en charge.');
  const id = crypto.randomUUID();
  const path = folder + '/' + id + '.' + extension;
  const name = typeof source === 'string' ? id + '.' + extension : source.name;
  const bucket = db.storage.from('isi-media');
  const { error } = await bucket.upload(path, file, { contentType: file.type });
  if (error) throw error;
  const result = await db.from('assets').insert({ id, path, name, mime_type: file.type });
  if (result.error) {
    await bucket.remove([path]);
    throw result.error;
  }
  return id;
}
