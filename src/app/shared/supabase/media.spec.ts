import { sources } from '../images.generated';
import type { SupabaseClient } from '@supabase/supabase-js';
import { afterEach, expect, it, vi } from 'vitest';
import { signMedia, optimizeUpload, uploadMedia, type Asset } from './media';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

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

it('resizes a portrait, publishes only the smaller copy and rolls back rejected inserts', async () => {
  const file = new File([new Uint8Array(160000)], 'portrait.jpg', { type: 'image/jpeg' });
  const webp = new Blob([new Uint8Array(25000)], { type: 'image/webp' });
  const image = { width: 1600, height: 2400, close: vi.fn() };
  const drawImage = vi.fn();
  vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue(image));
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
    drawImage,
  } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((done) => done(webp));
  const upload = vi.fn().mockResolvedValue({ error: null });
  const remove = vi.fn();
  const insert = vi.fn().mockResolvedValue({ error: null });
  const connect = async () =>
    ({
      storage: { from: () => ({ upload, remove }) },
      from: () => ({ insert }),
    }) as unknown as SupabaseClient;

  const id = await uploadMedia('students', file, connect);
  expect(drawImage).toHaveBeenCalledWith(image, 0, 0, 640, 960);
  expect(image.close).toHaveBeenCalledOnce();
  expect(upload).toHaveBeenCalledWith(`originals/${id}.jpg`, file, { contentType: file.type });
  expect(upload).toHaveBeenCalledWith(`students/${id}.webp`, webp, { contentType: webp.type });
  expect(insert).toHaveBeenCalledExactlyOnceWith({
    id,
    path: `students/${id}.webp`,
    name: file.name,
    mime_type: webp.type,
  });
  expect(remove).not.toHaveBeenCalled();

  insert.mockResolvedValueOnce({ error: new Error('refused') });
  await expect(uploadMedia('students', file, connect)).rejects.toThrow('refused');
  expect(remove).toHaveBeenCalledExactlyOnceWith(upload.mock.calls.slice(2).map(([key]) => key));
});
