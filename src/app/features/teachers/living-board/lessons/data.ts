import { blue, orange, white, type Chalk } from '../chalk';

function axes(c: Chalk) {
  c.line('M98 143l15 -21 15 21 M113 122V416H807l-21 -14 M807 416l-21 14');
  c.label(829, 435, 38);
  c.label(78, 150, 38);
}

export function regression(c: Chalk) {
  axes(c);
  [
    [177, 351],
    [235, 305],
    [277, 351],
    [313, 265],
    [401, 302],
    [452, 219],
    [499, 271],
    [550, 204],
    [632, 233],
    [685, 129],
    [740, 174],
  ].forEach(([x, y]) => c.circle(x, y, 8, blue, 7));
  c.line('M144 375 L779 144', orange, 6, true);
  c.label(596, 327, 36, orange);
  c.label(596, 373, 36, orange);
}

export function maths(c: Chalk) {
  c.line('M98 401H810l-20 -13 M810 401l-20 13 M450 443V113l-13 19 M450 113l13 19');
  c.line('M180 129 Q450 674 720 129', blue, 6, true);
  for (const x of [260, 640]) {
    c.line(`M${x} 401V267`, orange, 3);
    c.circle(x, 267, 7, orange, 7);
  }
  c.line('M260 267H640', orange, 2);
  c.label(260, 452, 37);
  c.label(640, 452, 37);
  c.label(422, 252, 34);
  c.label(560, 163, 46, orange);
}

export function neural(c: Chalk) {
  const inputs = [181, 272, 363],
    middle = [138, 227, 316, 405];
  inputs.forEach((y, i) =>
    middle.forEach((z, j) => c.line(`M175 ${y}L445 ${z}`, blue, 2.5, i === j)),
  );
  middle.forEach((y, i) => c.line(`M495 ${y}L730 272`, blue, 3, i % 2 === 0));
  inputs.forEach((y) => c.circle(150, y, 25));
  middle.forEach((y) => c.circle(470, y, 25));
  c.circle(761, 272, 32, orange, 7);
  c.label(145, 459, 37);
  c.label(472, 463, 35);
  c.label(757, 459, 37, orange);
}

export function database(c: Chalk) {
  for (const i of [0, 1]) {
    const x = i === 0 ? 75 : 545;
    c.box(x, 143, 281, 252);
    c.line(`M${x} 223h280 M${x} 309h280`, blue, 3);
    [0, 1, 2].forEach((j) => c.label(x + 140, 196 + j * 85, 40, j === 1 ? orange : white));
  }
  c.line('M360 266h180', orange, 5, true);
  c.label(383, 242, 36);
  c.label(520, 242, 36);
}

export function pixels(c: Chalk) {
  c.box(55, 166, 263, 203);
  c.circle(237, 223, 23, orange);
  c.line('M57 338l80 -95 55 66 39 -32 85 77', blue);
  c.arrow(349, 266, 458);
  const rows = [
    '.........',
    '......oo.',
    '..b...oo.',
    '.bbb..b..',
    'bbbbb.bb.',
    'bbbbbbbbb',
    'bbbbbbbbb',
  ];
  rows.forEach((line, y) =>
    [...line].forEach((cell, x) => {
      const left = 490 + 39 * x;
      c.line(
        `M${left} ${151 + y * 39}h6`,
        cell === 'b' ? blue : cell === 'o' ? orange : white,
        cell === '.' ? 5 : 27,
      );
    }),
  );
  c.label(184, 433, 37);
  c.label(655, 461, 37);
}
