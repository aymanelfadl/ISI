import { type Pen, dot, ink, orange, star, stroke } from './drawing';

// The plates share a 600 × 500 drawing area on the left page.
function surface(pen: Pen) {
  stroke(
    pen,
    'M37 355V46 M26 68L37 45 48 68 M37 355L353 479 578 355 M562 352L578 355 568 370',
    ink,
    3,
  );
  pen.setLineDash([7, 9]);
  stroke(pen, 'M37 355L270 249 578 355 M442 80V350', '#6683a0', 2);
  pen.setLineDash([]);
  function point(u: number, v: number) {
    const peak = (x: number, y: number, radius: number) =>
      Math.exp(-((u - x) ** 2 + (v - y) ** 2) / radius);
    const elevation =
      300 * peak(0.81, 0.3, 0.044) + 148 * peak(0.28, 0.53, 0.07) + 35 * Math.sin(v * 6 + u * 5);
    return [40 + u * 312 + (1 - v) * 223, 247 + 116 * u + 104 * v - elevation] as const;
  }
  // Paint ribbons from back to front, so the crest hides the far grid lines.
  for (let row = 0; row < 26; row++) {
    const v = row / 26;
    pen.beginPath();
    for (let x = 0; x <= 64; x++) pen.lineTo(...point(x / 64, v));
    for (let x = 64; x >= 0; x--) pen.lineTo(...point(x / 64, v + 1 / 26));
    pen.closePath();
    pen.fillStyle = 'hsl(207 63% ' + (93 - Math.sin(row * 0.45) * 6) + '%)';
    pen.fill();
    pen.strokeStyle = ink;
    pen.lineWidth = 1.7;
    pen.stroke();
    for (let col = 1; col < 23; col++) {
      pen.beginPath();
      pen.moveTo(...point(col / 23, v));
      pen.lineTo(...point(col / 23, v + 1 / 26));
      pen.stroke();
    }
  }
  const summit = point(0.81, 0.3);
  const start = point(0.25, 0.52);
  pen.setLineDash([8, 12]);
  stroke(pen, 'M' + start.join(' ') + ' Q250 -33 ' + summit.join(' '), orange, 5);
  pen.setLineDash([]);
  for (const p of [start, summit]) {
    dot(pen, ...p, 14, ink);
    dot(pen, ...p, 10);
  }
  star(pen, summit[0] + 32, summit[1] - 29, 22);
  star(pen, 127, 86, 19, ink);
  star(pen, 95, 123, 10);
}

function weave(pen: Pen) {
  pen.translate(300, 250);
  for (let i = 0; i < 42; i++) {
    pen.rotate(Math.PI / 21);
    stroke(
      pen,
      'M-240 0 C-110 -168 137 177 240 0 C133 -177 -110 168 -240 0Z',
      i % 7 === 0 ? orange : ink,
      i % 7 === 0 ? 4 : 2,
    );
  }
  star(pen, 0, 0, 48);
}

function circuit(pen: Pen) {
  // Fan out the traces on all four sides of the chip.
  pen.translate(300, 250);
  for (let side = 0; side < 4; side++) {
    for (let i = -3; i <= 3; i++) {
      const y = i * 26;
      const end = 232 - Math.abs(i) * 15;
      const color = (i + side) % 4 === 0 ? orange : ink;
      stroke(pen, `M100 ${y}H132L${end} ${i * 47}`, color, 6);
      dot(pen, end, i * 47, 12, color);
      dot(pen, end, i * 47, 5, '#fffbef');
    }
    pen.rotate(Math.PI / 2);
  }
  stroke(pen, 'M-102 -102H102V102H-102Z M-85 -85H85V85H-85Z', ink, 6);
  stroke(pen, 'M-34 -28L-66 0 -34 28 M34 -28L66 0 34 28 M15 -45L-15 45', ink, 10);
  star(pen, -191, -166, 28);
  star(pen, 192, 179, 20);
}

function cube(pen: Pen) {
  const corners = [
    [0, 0],
    [275, 0],
    [0, 260],
    [275, 260],
  ];
  pen.translate(72, 170);
  for (const [x, y] of corners) {
    pen.setLineDash([8, 8]);
    stroke(pen, `M${x} ${y}l170 -118`, ink, 4);
    pen.setLineDash([]);
  }
  pen.font = '600 36px "Caveat Variable"';
  for (const offset of [170, 0]) {
    pen.save();
    pen.translate(offset, offset ? -118 : 0);
    stroke(pen, 'M0 0H275V260H0Z', offset ? '#5084a7' : ink, 6);
    corners.forEach(([x, y], i) => {
      dot(pen, x, y, 17, ink);
      dot(pen, x, y, 11, i === 1 || i === 2 ? orange : 'white');
      pen.fillStyle = ink;
      pen.fillText((i + (offset ? 4 : 0)).toString(2).padStart(3, '0'), x, y - 23);
    });
    pen.restore();
  }
}

function vision(pen: Pen) {
  stroke(pen, 'M44 147V54H138 M462 54H556V147 M556 353V446H462 M138 446H44V353', ink, 7);
  stroke(pen, 'M38 250Q300 -50 562 250Q300 550 38 250Z', ink, 8);
  pen.translate(300, 250);
  dot(pen, 0, 0, 134, ink);
  dot(pen, 0, 0, 128, '#dfedf7');
  for (let i = 0; i < 64; i++) {
    pen.rotate(Math.PI / 32);
    stroke(pen, i % 4 === 0 ? 'M64 0L116 0' : 'M78 0L106 0', i % 4 === 0 ? orange : ink, 4);
  }
  dot(pen, 0, 0, 58, ink);
  star(pen, -15, -18, 26, '#fffaf0');
  star(pen, 162, -140, 24);
  star(pen, 195, -171, 12, ink);
}

function web(pen: Pen) {
  pen.translate(300, 250);
  pen.rotate(-0.28);
  for (const radius of [78, 150, 200]) {
    pen.beginPath();
    pen.ellipse(0, 0, radius, 200, 0, 0, Math.PI * 2);
    pen.strokeStyle = ink;
    pen.lineWidth = radius === 200 ? 7 : 3;
    pen.stroke();
  }
  stroke(pen, 'M-200 0H200 M0 -200V200 M-173 -100Q0 -42 173 -100 M-173 100Q0 42 173 100', ink, 3);
  stroke(pen, 'M-150 0 Q-87 -258 73 -76 Q230 -93 150 0 Q70 178 -150 0Z', orange, 7);
  for (const [x, y] of [
    [-150, 0],
    [73, -76],
    [150, 0],
  ]) {
    dot(pen, x, y, 18, ink);
    dot(pen, x, y, 12);
  }
  star(pen, 216, -117, 24);
  star(pen, -233, 75, 13, ink);
}

function network(pen: Pen) {
  const layers = [3, 5, 4, 2].map((count, i) =>
    Array.from(
      { length: count },
      (_, j) => [60 + i * 160, 250 + (j - (count - 1) / 2) * 97] as const,
    ),
  );
  for (let i = 1; i < layers.length; i++) {
    for (const [x, y] of layers[i - 1]) {
      for (const [u, v] of layers[i]) stroke(pen, `M${x} ${y}L${u} ${v}`, '#557fa2', 3);
    }
  }
  const path = layers.map((layer, i) => layer[[1, 0, 1, 0][i]]);
  stroke(pen, 'M' + path.map((point) => point.join(' ')).join('L'), orange, 8);
  for (const point of layers.flat()) {
    dot(pen, ...point, 24, ink);
    dot(pen, ...point, 18, path.includes(point) ? orange : '#e0eef8');
  }
  star(pen, 490, 80, 26);
  star(pen, 537, 54, 14, ink);
}

export const diagrams = { surface, weave, circuit, cube, vision, web, network };
