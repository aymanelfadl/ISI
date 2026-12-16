import { expect, it } from 'vitest';
import { Workspace } from './workspace';
it('keeps drafts and history local to this admin session', () => {
  const workspace = new Workspace();
  const first = workspace.content().enseignants[0];
  workspace.open('enseignants', first);
  workspace.save({ ...first, title: 'Brouillon', draft: true });
  expect(workspace.content().historique).toHaveLength(1);
  expect(workspace.content().enseignants[0].title).toBe('Brouillon');
  expect(new Workspace().content().enseignants[0]).toEqual(first);
});
it('adds a document without changing the other sections', () => {
  const workspace = new Workspace();
  const before = workspace.content();
  workspace.open('documents');
  workspace.save({ title: 'Guide', detail: 'Exemple', draft: true });
  expect(workspace.content().documents).toHaveLength(1);
  expect(workspace.content().enseignants).toBe(before.enseignants);
  expect(workspace.editing()).toBeNull();
});
