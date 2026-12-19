import { InjectionToken } from '@angular/core';
import { publicClient } from './client';
import type { publishedContent } from './public-content';

export type PublicContent = Awaited<ReturnType<typeof publishedContent>>;
export const PUBLIC_CONTENT = new InjectionToken<PublicContent>('Published Supabase content');

export async function loadPublished(homeOnly = false) {
  const { publishedContent } = await import('./public-content');
  return publishedContent(await publicClient(), homeOnly);
}
