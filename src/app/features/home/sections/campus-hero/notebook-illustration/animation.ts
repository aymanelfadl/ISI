import type { gsap } from 'gsap';
import type { createNotebook } from './models/notebook';

type Notebook = ReturnType<typeof createNotebook>;

export function pose(notebook: Notebook, open: number, fromBack = false) {
  notebook.book.position.set(0, 0.14, 0);
  notebook.book.rotation.set(-0.26 - 0.08 * open, 0.29 - 0.36 * open, 0.095);
  notebook.open(open, fromBack);
}

// Travel along a shallow arc, with one full turn before the cover faces the reader.
function flyIn({ book }: Notebook, progress: number) {
  const remaining = 1 - progress;
  const lift = Math.sin(Math.PI * progress);
  const spin = progress * progress * (3 - 2 * progress);
  book.position.set(
    -6.6 * remaining ** 2,
    0.14 + 2.8 * remaining ** 2 + 0.54 * lift,
    -64 * remaining ** 3,
  );
  book.rotation.set(-0.26 - 0.22 * lift, 0.29 - 2 * Math.PI * (1 - spin), 0.095 - 0.38 * lift);
}

export function introduce(timeline: gsap.core.Timeline, notebook: Notebook) {
  const flight = { progress: 0 };
  pose(notebook, 0);
  flyIn(notebook, 0);
  notebook.spread(notebook.lastIndex);
  let upcoming = notebook.lastIndex - 1;
  timeline.to(flight, {
    progress: 1,
    duration: 1.25,
    ease: 'none',
    onUpdate() {
      flyIn(notebook, flight.progress);
      // Prepare one spread per frame before the pages fan back into view.
      if (upcoming >= 0) notebook.prepare(upcoming--);
    },
  });
  moveCover(timeline, notebook, 'open', 0.18);

  // Fan back to the beginning. Each moving sheet reveals a new left page
  // as it lifts, and becomes the new right page when it lands.
  const start = timeline.duration();
  let right = notebook.lastIndex;
  let left = notebook.lastIndex;
  for (let leaf = 0; leaf < notebook.lastIndex; leaf++) {
    const next = notebook.lastIndex - 1 - leaf;
    const page = { turn: 1 };
    timeline.to(
      page,
      {
        turn: 0,
        duration: 0.72,
        ease: 'sine.inOut',
        onStart() {
          left = next;
          notebook.spread(left, right);
        },
        onUpdate: () => notebook.turn(leaf, next, next + 1, page.turn),
        onComplete() {
          right = next;
          notebook.spread(left, right);
        },
      },
      start + leaf * 0.14,
    );
  }
  moveCover(timeline, notebook, 'front', 0.15);
}

export function writeQuote(timeline: gsap.core.Timeline, notebook: Notebook, index: number) {
  const ink = { progress: 0 };
  // Clear the destination before it comes into view. The ink starts when the sheet lands.
  notebook.write(index, 0);
  timeline.to(ink, {
    progress: 1,
    duration: 1.8,
    ease: 'none',
    onUpdate: () => notebook.write(index, ink.progress),
  });
}

export function turnPage(
  timeline: gsap.core.Timeline,
  notebook: Notebook,
  current: number,
  next: number,
  forward: boolean,
) {
  const from = forward ? current : next;
  const to = forward ? next : current;
  const progress = { turn: forward ? 0 : 1 };
  notebook.spread(from, to);
  timeline.to(progress, {
    turn: forward ? 1 : 0,
    duration: 0.9,
    ease: 'sine.inOut',
    onUpdate: () => notebook.turn(0, from, to, progress.turn),
    onComplete: () => notebook.spread(next),
  });
}

export function moveCover(
  timeline: gsap.core.Timeline,
  notebook: Notebook,
  target: 'open' | 'front' | 'back',
  delay = 0,
) {
  const state = { open: target === 'open' ? 0 : 1 };
  timeline.to(state, {
    open: target === 'open' ? 1 : 0,
    delay,
    duration: 1.05,
    ease: 'power2.inOut',
    onUpdate: () => pose(notebook, state.open, target === 'back'),
  });
}

export function finishReading(timeline: gsap.core.Timeline, notebook: Notebook) {
  moveCover(timeline, notebook, 'back');
  const flip = { progress: 0 };
  timeline.to(flip, {
    delay: 0.5,
    duration: 1.15,
    progress: 1,
    ease: 'power2.inOut',
    onUpdate() {
      const lift = Math.sin(Math.PI * flip.progress);
      notebook.flipToFront(flip.progress);
      notebook.book.position.set(0, 0.14 + 0.3 * lift, 1.15 * lift);
      notebook.book.rotation.z = 0.095 - 0.14 * lift;
    },
    onComplete() {
      pose(notebook, 0);
      notebook.spread(0);
    },
  });
}
