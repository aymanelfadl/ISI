import { it, expect } from 'vitest';
import { status, blank, normalize } from './news';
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
