import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { expect, it, vi } from 'vitest';
import { Session } from '../../../auth/session';
import { contentClient, NewsStore } from '../news-store';
import { NewsEditor } from './editor';

vi.mock('idb-keyval', () => ({
  get: async () => undefined,
  set: async () => {},
  del: async () => {},
}));

it('sends the selected event day separately when publishing immediately', async () => {
  const rpc = vi.fn().mockResolvedValue({ error: { code: 'offline' } });
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: Session, useValue: { userId: 'admin' } },
      { provide: contentClient, useValue: async () => ({ rpc }) },
    ],
  });
  const store = TestBed.inject(NewsStore);
  store.extended.set(true);
  store.categories.set(['Conférence']);
  const fixture = TestBed.createComponent(NewsEditor);
  fixture.detectChanges();
  const editor = fixture.componentInstance;
  await vi.waitFor(() => expect(editor.ready()).toBe(true));
  editor.form.patchValue({ title: 'Atelier', category: 'Conférence', author: 'ISI' });
  editor.editor!.commands.setContent('<p>Programme</p>');
  const date = fixture.nativeElement.querySelector('input[type="date"]');
  date.value = '2099-05-17';
  date.dispatchEvent(new Event('input'));
  await editor.save(false);
  expect(rpc).toHaveBeenCalledWith('save_article', {
    story: expect.objectContaining({
      state: 'published',
      publish_at: null,
      display_date: '2099-05-17',
      date_precision: 'day',
    }),
    files: [],
  });
});
