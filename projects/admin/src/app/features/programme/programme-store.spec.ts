import { it, expect } from 'vitest';
import { curriculum, updateCourse } from './programme-store';
it('moves a module into a specialisation exactly once', () => {
  const original = curriculum[0].modules[0];
  const result = updateCourse(curriculum, original, 'sd', original);
  expect(result[0].modules).not.toContain(original);
  expect(result.find((b) => b.key === 'sd')?.modules).toContain(original);
  expect(result.flatMap((b) => b.modules)).toHaveLength(
    curriculum.flatMap((b) => b.modules).length,
  );
});
it('keeps an edited module in its original position', () => {
  const block = curriculum[0];
  const original = block.modules[2];
  const edited = { ...original, name: 'Test' };
  const result = updateCourse(curriculum, original, block.key, edited);
  expect(result[0].modules[2]).toEqual(edited);
  expect(block.modules[2]).toBe(original);
});
