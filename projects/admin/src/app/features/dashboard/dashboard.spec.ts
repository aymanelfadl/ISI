import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { expect, it, vi } from 'vitest';
import { Dashboard } from './dashboard';
import { NewsStore } from '../news/news-store';
import { blank } from '../news/news';
import { adminClient } from '@shared/supabase/client';

import { contentClient } from '../news/news-store';

it('filters before limiting recent articles and advances the publication schedule', async () => {
  const connect = vi.fn();
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: contentClient, useValue: connect }],
  });
  const news = TestBed.inject(NewsStore);
  const article = { ...blank(), state: 'published' as const, end: '' };
  news.now.set(Date.parse('2026-01-01'));
  const articles = [
    ...Array.from({ length: 6 }, (_, i) => ({ ...article, id: String(i), start: '' })),
    { ...article, id: 'later', start: '2099-01-03', title: 'Plus tard' },
    { ...article, id: 'next', start: '2099-01-02', title: 'Demain' },
  ].map((row) => ({
    ...row,
    category: { name: 'Annonce' },
    publish_at: row.start || '2020-01-01',
    archive_at: null,
    article_attachments: [],
    cover: null,
    body_html: '<p>Corps</p>',
  }));
  connect.mockResolvedValue({
    from(table: string) {
      return {
        select() {
          return this;
        },
        order() {
          return this;
        },
        range() {
          return this;
        },
        returns: () => ({
          data: table === 'news_categories' ? [{ name: 'Annonce' }, { name: 'Autre' }] : articles,
          count: articles.length,
        }),
        count: table === 'modules' ? 4 : 0,
      };
    },
  } as unknown as Awaited<ReturnType<typeof adminClient>>);
  const fixture = TestBed.createComponent(Dashboard);
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  const root: HTMLElement = fixture.nativeElement;
  expect(Array.from(root.querySelectorAll('.stats b'), (el) => el.textContent)).toEqual([
    '8',
    '4',
    '0',
    '0',
  ]);
  expect(root.querySelector('.more')).not.toBeNull();
  expect(news.categories()).toEqual(['Annonce', 'Autre']);
  expect(news.articles()[0].body).toBe('<p>Corps</p>');
  expect(root.querySelector('.upcoming strong')?.textContent).toBe('Demain');
  expect(root.querySelectorAll('.line')).toHaveLength(5);
  Array.from(root.querySelectorAll('button'))
    .find((b) => b.textContent.includes('Programmées'))!
    .click();
  fixture.detectChanges();
  expect(root.querySelectorAll('.line')).toHaveLength(2);
  fixture.componentInstance.overview.reload();
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  expect(root.querySelectorAll('.line')).toHaveLength(2);
  connect.mockRejectedValueOnce(new Error('offline'));
  fixture.componentInstance.overview.reload();
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  expect(root.querySelector('[role=alert]')).not.toBeNull();
  fixture.componentInstance.overview.reload();
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
  expect(root.querySelectorAll('.line')).toHaveLength(2);
  news.now.set(Date.parse('2099-01-02'));
  fixture.detectChanges();
  expect(root.querySelector('.upcoming strong')?.textContent).toBe('Plus tard');
  expect(root.querySelectorAll('.line')).toHaveLength(1);
});

it('keeps the loaded article intact when the save is rejected', async () => {
  const rpc = vi.fn().mockResolvedValue({ error: { code: '42501' } });
  TestBed.configureTestingModule({
    providers: [{ provide: contentClient, useValue: async () => ({ rpc }) }],
  });
  const store = TestBed.inject(NewsStore);
  const original = blank();
  store.articles.set([original]);
  const saved = await store.save({ ...original, title: 'Unsaved' }, 'Publication');
  expect(saved).toBe(false);
  expect(rpc).toHaveBeenCalledWith(
    'save_article',
    expect.objectContaining({ story: expect.objectContaining({ title: 'Unsaved' }) }),
  );
  expect(store.articles()[0]).toBe(original);
  expect(store.warning()).toContain('Enregistrement impossible');
});
