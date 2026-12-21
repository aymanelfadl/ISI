import { blue, orange, type Chalk } from '../chalk';

export function modelling(c: Chalk) {
  c.label(450, 168, 42);
  c.line('M303 192L210 254 M601 192L690 254', blue, 4, true);
  c.box(72, 269, 260, 129);
  c.box(568, 269, 260, 129);
  c.line('M72 334h260 M568 334h260', blue, 3);
  c.label(202, 316, 41);
  c.label(202, 376, 36, blue);
  c.label(698, 316, 41);
  c.label(698, 376, 36, blue);
  c.label(448, 306, 38, orange);
  c.arrow(342, 335, 555);
}

export function fullStack(c: Chalk) {
  c.box(48, 180, 216, 167);
  c.line('M49 217h213 M71 199h4 M91 199h4 M112 199h4', blue);
  c.label(153, 302, 58, orange);
  c.arrow(274, 265, 353);
  for (let i = 0; i < 3; i++) {
    c.box(372, 175 + i * 62, 161, 48);
    c.circle(399, 199 + i * 62, 6, orange);
    c.line(`M447 ${199 + i * 62}h60`, blue);
  }
  c.arrow(548, 265, 627);
  c.line(
    'M649 200 C649 150 846 150 846 200 C846 250 649 250 649 200 M649 200V327 C649 375 846 375 846 327V200',
  );
  c.line('M649 263 C649 311 846 311 846 263', blue);
  c.label(155, 417, 36);
  c.label(450, 417, 36);
  c.label(748, 417, 36);
}

export function semanticWeb(c: Chalk) {
  c.line('M296 270H597', blue, 5, true);
  c.line('M574 254l23 16 -23 16', orange);
  c.circle(175, 270, 111);
  c.circle(724, 270, 111);
  c.label(175, 283, 41);
  c.label(724, 283, 48);
  c.label(447, 244, 42, orange);
  [0, 1, 2].forEach((i) => c.label(175 + i * 275, 444, 37, blue));
}

export function structures(c: Chalk) {
  c.line('M413 183L277 255 M487 183L623 255 M207 304L139 369 M273 304L341 369', blue);
  for (const [x, y] of [
    [450, 162],
    [240, 276],
    [660, 276],
    [110, 398],
    [370, 398],
  ]) {
    c.circle(x, y, 42, orange);
    c.label(x, y + 16, 45);
  }
}

export function python(c: Chalk) {
  c.box(69, 140, 450, 270);
  c.label(245, 205, 42);
  c.label(277, 277, 41, blue);
  c.label(309, 352, 42);
  c.arrow(532, 276, 631);
  c.label(739, 293, 55, orange);
}

export function mobile(c: Chalk) {
  function phone(x: number, tapped: boolean) {
    c.box(x - 85, 122, 170, 308);
    c.line(`M${x - 20} 143h40 M${x - 29} 410h58`, blue, 4);
    c.label(x, 265, 88);
    c.circle(x, 340, 32, orange);
    c.line(`M${x - 13} 340h26 M${x} 327v26`, orange);
    if (tapped) c.circle(x, 340, 44, blue, 3);
  }

  phone(150, true);
  c.arrow(248, 275, 321);
  c.label(450, 202, 40, blue);
  c.box(334, 230, 232, 90);
  c.label(450, 291, 46, orange);
  c.arrow(579, 275, 652);
  phone(750, false);
}

export function layers(c: Chalk) {
  [0, 1, 2].forEach((i) => {
    const y = 122 + i * 121;
    c.line(
      `M88 ${y + 52}l115 -49h221l-115 49z M88 ${y + 52}v22h221l115 -49v-22 M309 ${y + 52}v22`,
      i === 1 ? orange : blue,
    );
    c.line(`M446 ${y + 35}h102`, blue, 4, true);
    c.label(694, y + 48, 41);
  });
}

export function agents(c: Chalk) {
  c.box(297, 112, 306, 88, orange);
  c.label(450, 169, 45);
  [0, 1, 2].forEach((i) => {
    const x = 153 + 297 * i;
    c.line(`M450 205Q450 245 ${x} 305`, blue, 4, true);
    c.box(x - 62, 310, 124, 76);
    c.circle(x - 24, 347, 6, orange, 8);
    c.circle(x + 24, 347, 6, orange, 8);
    c.label(x, 449, 38);
  });
}
