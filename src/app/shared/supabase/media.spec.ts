import { sources } from '../images.generated';
import type { SupabaseClient } from '@supabase/supabase-js';
import { afterEach, expect, it, vi } from 'vitest';
import { signMedia, optimizeUpload, type Asset } from './media';

afterEach(() => vi.restoreAllMocks());

it('uses hashed local artwork but always checks Storage for uploads, even with the same filename', async () => {
  const createSignedUrls = vi.fn(async (paths: string[]) => ({
    data: paths.map((path) => ({ path, signedUrl: 'signed/' + path })),
  }));
  const db = { storage: { from: () => ({ createSignedUrls }) } } as unknown as SupabaseClient;
  const local = { path: 'assets/images/logo-isi.png' } as Asset;
  const upload = { path: 'students/logo-isi.png' } as Asset;
  const lookup = await signMedia(db, [local, local, upload, upload], sources);
  expect(lookup(local)).toMatch(/^\/assets\/optimized\/logo-isi-[a-f0-9]+\.webp$/);
  expect(lookup(upload)).toBe('signed/students/logo-isi.png');
  expect(createSignedUrls).toHaveBeenCalledWith([upload.path], 3600);
  await signMedia(db, [upload]);
  expect(createSignedUrls).toHaveBeenCalledTimes(2);
});

it('preserves PDFs, existing WebP files and unsupported encoders', async () => {
  for (const type of ['application/pdf', 'image/webp', 'image/jpeg']) {
    const file = new Blob([new Uint8Array(150000)], { type });
    expect(await optimizeUpload(file, 960)).toBe(file);
  }
});
