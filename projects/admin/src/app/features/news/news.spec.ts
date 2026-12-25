import { it, expect } from 'vitest';
import { status, blank, dateLabel, normalize } from './news';

it('shows the event date in the news list while keeping publication independent', () => {
  const article = {
    ...blank(),
    state: 'published' as const,
    start: '2026-01-01T09:00',
    display_date: '2026-05-17',
  };
  expect(dateLabel(article)).toBe('17 mai 2026');
  expect(dateLabel({ ...article, date_precision: 'month' })).toBe('mai 2026');
  expect(dateLabel({ ...article, display_date: null })).toBe('1 janv. 2026');
  expect(status(article, Date.parse(article.start))).toBe('Publiée');
});

it('keeps drafts private and switches status at both publication boundaries', () => {
  const item = {
    ...blank(),
    state: 'published' as const,
    start: '2026-01-01T09:00',
    end: '2026-01-02T09:00',
  };
  const now = Date.parse(item.start);
  expect(status(item, now - 1)).toBe('Programmée');
  expect(status(item, now)).toBe('Publiée');
  expect(status(item, Date.parse(item.end))).toBe('Archivée');
  expect(status({ ...item, state: 'draft' }, now)).toBe('Brouillon');
});
it('matches accents and case in French queries', () => expect(normalize(' École ')).toBe('ecole'));
