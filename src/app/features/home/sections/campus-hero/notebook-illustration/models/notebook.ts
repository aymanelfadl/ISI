import type { NotebookContent } from '../content/scientists';
import { Group } from 'three';
import { createSpreads } from '../art/paper';
import { cover, ribbon, spine, width } from './cover';
import { createPage } from './page';

export function createNotebook(redraw: () => void, content: NotebookContent) {
  const book = new Group();
  const hinge = new Group();
  const left = cover(true, content);
  const right = cover(false, content);
  const binding = spine();
  const bookmark = ribbon();
  const first = createPage();
  const last = createPage();
  left.add(first.group);
  right.add(last.group);
  hinge.add(left, right, binding, bookmark);
  book.add(hinge);

  const spreads = createSpreads(redraw, content.entries);
  const lastIndex = content.entries.length - 1;
  const leaves = Array.from({ length: lastIndex }, () => {
    const page = createPage();
    page.group.visible = false;
    hinge.add(page.group);
    return page;
  });

  function open(amount: number, fromBack = false) {
    const fold = 1 - amount;
    left.rotation.y = fold * Math.PI;
    // Counter-rotate the hinge to hold the left side still as the back cover lifts.
    hinge.rotation.y = fromBack ? -left.rotation.y : 0;
    hinge.position.set((fromBack ? 1 : -1) * (width / 2) * fold, 0, 0);
    binding.scale.x = binding.scale.z = 1 - 0.84 * amount;
    binding.position.set(0.16 * (1 - amount), 0, -0.31 * amount);
    bookmark.position.z = -0.09 * (1 - amount);
    first.bend(1, amount);
    last.bend(0, amount);
  }

  function flipToFront(progress: number) {
    // Spin the closed book around its centre, keeping the spine on the outside.
    hinge.rotation.y = Math.PI * (1 - progress);
    hinge.position.set(-width / 2, 0, 0).applyEuler(hinge.rotation);
  }

  function spread(leftIndex: number, rightIndex = leftIndex) {
    const leftSpread = spreads.get(leftIndex);
    const rightSpread = spreads.get(rightIndex);
    first.print(leftSpread.right, leftSpread.left);
    last.print(rightSpread.right, rightSpread.left);
  }

  function turn(leaf: number, from: number, to: number, progress: number) {
    const page = leaves[leaf];
    page.group.visible = progress > 0 && progress < 1;
    if (!page.group.visible) return;
    page.print(spreads.get(from).right, spreads.get(to).left);
    page.bend(progress);
  }

  return {
    book,
    lastIndex,
    open,
    flipToFront,
    spread,
    turn,
    write(index: number, progress: number) {
      spreads.get(index).write(progress);
    },
    prepare(index: number) {
      if (index >= 0 && index <= lastIndex) spreads.get(index);
    },
    dispose: spreads.dispose,
  };
}
