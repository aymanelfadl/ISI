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

export async function signMedia(
  client: SupabaseClient,
  assets: (Asset | null)[],
  sources: Record<string, string> = {},
) {
  const paths = [...new Set(assets.flatMap((file) => (file ? [file.path] : [])))];
  const urls = new Map<string, string>();
  const uncached = paths.filter((path) => {
    if (!Object.hasOwn(sources, path)) return true;
    urls.set(path, sources[path]);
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
      }
    }
  }
  return (file: Asset | null) => (file ? (urls.get(file.path) ?? '') : '');
}

// Leave attachments, small files and animated formats intact. Canvas encoding
// is optional, so an older browser can still use the existing upload path.
export async function optimizeUpload(file: Blob, maxSide: number): Promise<Blob> {
  if (file.size < 100_000 || !['image/jpeg', 'image/png'].includes(file.type)) return file;
  try {
    if (file.type === 'image/png' && (await file.slice(0, 65536).text()).includes('acTL'))
      return file;
    const image = await createImageBitmap(file);
    try {
      const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) return file;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const result = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/webp', 0.9),
      );
      return result?.type === 'image/webp' && result.size < file.size * 0.9 ? result : file;
    } finally {
      image.close();
    }
  } catch {
    return file;
  }
}

export async function uploadMedia(
  folder: 'students' | 'news' | 'library',
  source: string | File,
  connect = adminClient,
) {
  const db = await connect();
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
  const optimized = await optimizeUpload(file, folder === 'students' ? 960 : 1920);
  const path = folder + '/' + id + '.' + extensions[optimized.type];
  const name = typeof source === 'string' ? id + '.' + extensions[optimized.type] : source.name;
  const bucket = db.storage.from('isi-media');
  const uploaded: string[] = [];
  async function save(key: string, blob: Blob) {
    const { error } = await bucket.upload(key, blob, { contentType: blob.type });
    if (error) throw error;
    uploaded.push(key);
  }
  try {
    // Originals have no public asset row. Only the optimized path can be published.
    if (optimized !== file) await save('originals/' + id + '.' + extension, file);
    await save(path, optimized);
    const { error } = await db.from('assets').insert({ id, path, name, mime_type: optimized.type });
    if (error) throw error;
  } catch (error) {
    if (uploaded.length) await bucket.remove(uploaded);
    throw error;
  }
  return id;
}
