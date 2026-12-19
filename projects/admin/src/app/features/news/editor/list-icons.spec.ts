import { Editor } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import { expect, it } from 'vitest';
import { listIcons } from './list-icons';

it('round-trips list icons and discards unsupported identifiers', () => {
  const create = (content: string) => new Editor({ extensions: [StarterKit, listIcons], content });
  const original = create('<ul><li data-icon="books">A</li><li data-icon="../invalid">B</li></ul>');
  expect(original.getHTML()).toContain('data-icon="books"');
  expect(original.getHTML()).not.toContain('invalid');
  original.commands.setTextSelection(3);
  expect(original.commands.updateAttributes('listItem', { icon: 'brain' })).toBe(true);
  const saved = original.getHTML();
  original.destroy();
  const reopened = create(saved);
  expect(reopened.getHTML()).toContain('data-icon="brain"');
  expect(reopened.getHTML()).not.toContain('books');
  expect(reopened.getText()).toContain('B');
  reopened.destroy();
});
