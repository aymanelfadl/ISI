import { expect, it } from 'vitest';
import { packHours } from './schema';
it('saves contact hours in a JSON object and preserves additional keys', () => {
  const values = { email: 'test@example.org', week: '9h', friday: '10h', weekend: null };
  packHours(values, { holiday: 'Fermé', week: '8h' });
  expect(values).toEqual({
    email: 'test@example.org',
    opening_hours: { holiday: 'Fermé', week: '9h', friday: '10h', weekend: '' },
  });
});
