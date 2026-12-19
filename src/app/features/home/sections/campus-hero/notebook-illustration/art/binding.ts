import type { NotebookContent } from '../content/scientists';
import { dot, gold, star, stroke, surface, texture } from './drawing';

export function coverCloth(width = 800, height = 1000) {
  const pen = surface(width, height);
  const dye = pen.createLinearGradient(0, 0, width, height * 0.9);
  dye.addColorStop(0, '#0d5483');
  dye.addColorStop(0.52, '#0b416c');
  dye.addColorStop(1, '#062442');
  pen.fillStyle = dye;
  pen.fillRect(0, 0, width, height);
  pen.fillStyle = '#dde9f414';
  for (let y = 0; y < height; y += 4) pen.fillRect(0, y, width, 1);
  for (let x = 0; x < width; x += 4) pen.fillRect(x, 0, 1, height);
  return pen;
}

export function binding(front: boolean, content: NotebookContent) {
  const pen = coverCloth();
  pen.fillStyle = '#00183485';
  pen.fillRect(front ? 47 : 745, 0, 8, 1000);
  if (!front) {
    star(pen, 400, 500, 72, gold);
    return texture(pen);
  }
  pen.translate(24, 0);
  stroke(pen, 'M62 43H738V957H62Z', gold, 3);
  stroke(
    pen,
    'M123 63H677Q677 106 718 106V894Q677 894 677 937H123Q123 894 82 894V106Q123 106 123 63Z',
    gold,
    2,
  );
  for (const x of [96, 704]) for (const y of [77, 923]) star(pen, x, y, 11, gold);
  pen.fillStyle = gold;
  pen.font = 'bold 72px Georgia, serif';
  pen.fillText(content.name.toUpperCase(), 400, 210, 580);
  pen.font = 'italic 84px Georgia, serif';
  pen.fillStyle = '#fff1ca';
  pen.fillText(content.title, 400, 700, 580);
  pen.font = '500 40px "Caveat Variable", cursive';
  pen.fillText(content.subtitle, 400, 775, 572);
  pen.fillStyle = gold;
  pen.font = 'bold 38px Georgia, serif';
  pen.fillText(content.faculty, 400, 888, 180);
  stroke(pen, 'M190 875H300 M500 875H610', gold, 2);
  // A compass rose set inside three orbits.
  pen.translate(400, 421);
  pen.scale(0.9, 0.9);
  for (let i = 0; i < 3; i++) {
    pen.beginPath();
    pen.ellipse(0, 0, 210, 76, (i * Math.PI) / 3, 0, Math.PI * 2);
    pen.lineWidth = 3;
    pen.stroke();
  }
  pen.beginPath();
  pen.arc(0, 0, 147, 0, Math.PI * 2);
  pen.stroke();
  for (let i = 0; i < 60; i++) {
    stroke(pen, i % 5 === 0 ? 'M0 137V122' : 'M0 137V131', gold, 2);
    pen.rotate(Math.PI / 30);
  }
  for (let i = 0; i < 4; i++) {
    pen.fillStyle = gold;
    pen.fill(new Path2D('M0 -111L-22 -22L0 0Z'));
    stroke(pen, 'M0 -111L22 -22L0 0Z M-15 -30L-55 -55L-30 -15', gold, 3);
    star(pen, 174, 142, 18, gold);
    pen.rotate(Math.PI / 2);
  }
  dot(pen, 0, 0, 12, gold);
  dot(pen, 209, 0, 9, gold);
  dot(pen, -96, -90, 8, gold);
  return texture(pen);
}

export function pageEdges() {
  const pen = surface(64, 128);
  for (let y = 0; y < 128; y++) {
    pen.fillStyle = y % 30 < 4 ? '#9e805b' : y % 7 === 0 ? '#c9b99b' : '#fff5d9';
    pen.fillRect(0, y, 64, 1);
  }
  return texture(pen);
}
