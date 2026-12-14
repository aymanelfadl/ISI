// The left edge of the cover is the hinge, both on the shelf and in the reader.
export async function moveCover(
  source: HTMLElement,
  dialog: HTMLDialogElement,
  cover: HTMLElement,
  pages: HTMLElement,
  closing: boolean,
) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const options: KeyframeAnimationOptions = {
    duration: closing ? 1050 : 1650,
    direction: closing ? 'reverse' : 'normal',
  };

  // Measure the slot at rest, preserving any partial hover for the moving book.
  const grip = getComputedStyle(source).transform;
  const hidden = { opacity: 0, transform: 'none' };
  source.animate([hidden, hidden], options);
  const shelf = source.getBoundingClientRect();
  const book = cover.getBoundingClientRect();
  const left = shelf.right - book.left;
  const top = shelf.top + shelf.height / 2 - book.top - book.height / 2;
  const height = shelf.height / book.height;
  const width = shelf.width / (book.width * 0.35);
  const centered = (innerWidth - book.width * 0.9) / 2 - book.left;
  if (!closing && grip !== 'none') {
    const spread = pages.getBoundingClientRect();
    const x = shelf.left + shelf.width / 2 - spread.left;
    const y = shelf.bottom - spread.top;
    const transformOrigin = `${x}px ${y}px`;
    cover.parentElement!.animate(
      [
        { transform: grip, transformOrigin },
        { transform: 'none', transformOrigin },
      ],
      { duration: 300, easing: 'ease-in' },
    );
  }

  const ease = 'cubic-bezier(.35,0,.2,1)';
  const pull = (x: number, y: number, sx: number, sy: number, angle: number, tilt = 0) =>
    `translate(${x}px, ${y}px) scale(${sx}, ${sy}) perspective(3300px) rotateY(${angle}deg) rotateZ(${tilt}deg)`;

  // Pull out spine first. Let the cover face the reader briefly before opening.
  const binding = cover.animate(
    [
      { transform: pull(left, top, width, height, 90), visibility: 'visible', easing: 'ease-in' },
      {
        transform: pull(left + 16, top - 14, width * 1.24, height * 1.24, 73, -3),
        offset: 0.18,
        easing: ease,
      },
      { transform: pull(centered, -5, 0.9, 0.9, 4, -2), offset: 0.5, easing: 'ease-out' },
      { transform: pull(centered, 0, 0.9, 0.9, 0), offset: 0.61, easing: ease },
      { transform: pull(0, 0, 1, 1, -180), visibility: 'visible' },
    ],
    options,
  );

  dialog
    .querySelector('.mist')!
    .animate(
      [{ opacity: 0 }, { opacity: 0, offset: 0.18 }, { opacity: 1, offset: 0.52 }, { opacity: 1 }],
      options,
    );
  for (const control of dialog.querySelectorAll('header, .hint')) {
    control.animate([{ opacity: 0 }, { opacity: 0, offset: 0.81 }, { opacity: 1 }], options);
  }

  // The left page is on the inside of the moving cover until it lands.
  const spread = cover.offsetWidth < pages.offsetWidth;
  const closed = `translateX(${spread ? centered : 0}px) scale(.9)`;
  pages.animate(
    [
      { opacity: 0, transform: closed },
      { opacity: 0, transform: closed, offset: 0.58 },
      { opacity: 1, transform: closed, offset: 0.61, easing: ease },
      { opacity: 1, transform: 'translateX(0) scale(1)' },
    ],
    options,
  );
  if (spread) {
    const clipPath = 'inset(-20% -20% -20% 50%)';
    pages.animate([{ clipPath }, { clipPath }], options);
  }
  await binding.finished;
}
