import { type Chalk, blue, orange } from '../chalk';

export function cloud(c: Chalk) {
  c.line('M379 263 C291 267 292 163 361 168 C377 82 507 80 534 166 C607 153 622 262 544 263 Z');
  c.label(456, 216, 54, blue);
  c.line('M158 284 Q165 175 289 197', blue, 5, true);
  c.line('M266 177 L289 197 L261 210', orange);
  c.line('M615 193 Q756 169 757 272', blue, 5, true);
  c.line('M739 251 L757 272 L773 249', orange);
  c.box(80, 301, 155, 99);
  c.line('M107 359v-22a8 8 0 0 1 16 0v22a15 15 0 1 1 -16 0', orange);
  c.label(180, 367, 40);
  c.label(157, 453, 40, blue);
  c.box(694, 288, 119, 161);
  c.line('M734 306h38 M749 428h10', blue);
  c.label(753, 380, 45, orange);
  c.line('M393 342 Q456 284 519 342 M414 364 Q456 326 498 364 M438 385 Q456 366 474 385', blue, 7);
  c.circle(456, 406, 5, orange, 9);
}

export function distributed(c: Chalk) {
  c.box(76, 202, 202, 133);
  c.line('M53 353h249 M118 277l29 -24 29 24 32 -42 32 13', orange);
  c.label(175, 407, 40);
  [155, 280, 405].forEach((y) => {
    c.line(`M294 270 C448 270 407 ${y} 584 ${y}`, blue, 4, true);
    c.box(595, y - 36, 223, 72);
    c.circle(629, y, 7, orange);
    c.label(728, y + 11, 35);
  });
}

export function security(c: Chalk) {
  c.box(44, 211, 218, 109);
  c.label(153, 280, 49);
  c.arrow(274, 265, 356);
  c.line('M401 229v-35a49 49 0 1 1 98 0v35', blue, 11);
  c.box(373, 227, 154, 121);
  c.circle(450, 278, 15, orange, 8);
  c.line('M450 295v22', orange, 10);
  c.arrow(546, 265, 628);
  c.box(648, 211, 208, 109);
  c.label(752, 285, 46, orange);
  c.label(153, 379, 36, blue);
  c.label(450, 412, 36, blue);
  c.label(752, 379, 33, blue);
}

export function routing(c: Chalk) {
  const nodes = [
    [99, 285],
    [304, 160],
    [304, 374],
    [575, 150],
    [575, 370],
    [800, 264],
  ];
  for (const [a, b] of [
    [0, 1],
    [0, 2],
    [1, 2],
    [1, 3],
    [2, 3],
    [2, 4],
    [3, 4],
    [3, 5],
    [4, 5],
  ]) {
    c.line(`M${nodes[a]} L${nodes[b]}`, blue, 3);
  }
  c.line('M99 285 L304 374 575 150 800 264', orange, 6, true);
  nodes.forEach(([x, y]) => c.circle(x, y, 25));
  c.label(97, 358, 37);
  c.label(799, 337, 37);
  c.label(442, 451, 36, blue);
}

export function microservices(c: Chalk) {
  c.box(70, 218, 155, 108);
  c.line('M70 246h155 M92 232h6m15 0h6', blue);
  c.label(145, 300, 38);
  c.arrow(238, 273, 330);
  c.box(350, 162, 130, 233, orange);
  c.label(415, 291, 47);
  [0, 1, 2].forEach((i) => {
    const y = 156 + i * 125;
    c.line(`M485 276Q544 ${y} 615 ${y}`, blue, 4, true);
    c.box(626, y - 40, 203, 80);
    c.label(727, y + 13, 38);
  });
}
