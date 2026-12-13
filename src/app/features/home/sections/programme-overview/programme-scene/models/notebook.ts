import { Group, Mesh, MeshStandardMaterial, PlaneGeometry, Shape, ShapeGeometry } from 'three';
import { coverCloth } from '../../../campus-hero/notebook-illustration/art/binding';
import { gold, star, stroke, texture } from '../../../campus-hero/notebook-illustration/art/drawing';
import { block, colors, part, place } from './parts';

function coverPrint() {
  const pen = coverCloth(900, 820);
  stroke(pen, 'M22 22H878V798H22Z', gold, 4);
  stroke(
    pen,
    'M82 38H818Q818 82 862 82V738Q818 738 818 782H82Q82 738 38 738V82Q82 82 82 38Z',
    gold,
    2,
  );
  for (const x of [52, 848]) for (const y of [52, 768]) star(pen, x, y, 12, gold);

  pen.translate(450, 410);
  pen.strokeStyle = '#efc47a99';
  pen.lineWidth = 2;
  pen.beginPath();
  pen.arc(0, 0, 320, 0, Math.PI * 2);
  pen.stroke();
  for (let i = 0; i < 60; i++) {
    stroke(pen, i % 5 ? 'M0 313V304' : 'M0 313V288', gold, 2);
    pen.rotate(Math.PI / 30);
  }
  pen.fillStyle = gold;
  pen.font = 'italic 34px Georgia, serif';
  pen.fillText('∑   ·   π   ·   ∞', 174, 355);
  return texture(pen);
}

export function notebook() {
  const book = new Group();
  block(book, colors.blue, [4.65, 0.09, 4.25], [0, -0.36, 0]);
  block(book, colors.white, [4.52, 0.24, 4.12], [0, -0.2, 0]);
  block(book, colors.blue, [4.65, 0.09, 4.25], [0, -0.05, 0]);
  block(book, colors.navy, [0.32, 0.4, 4.25], [-2.18, -0.2, 0], 0.14);
  const print = new Mesh(
    new PlaneGeometry(4.54, 4.14),
    new MeshStandardMaterial({ map: coverPrint() }),
  );
  print.rotation.x = -Math.PI / 2;
  print.receiveShadow = true;
  place(book, print, [0, 0, 0]);

  const ribbon = new Shape();
  ribbon.moveTo(0, 0);
  ribbon.lineTo(0.32, 0);
  ribbon.lineTo(0.32, -0.72);
  ribbon.lineTo(0.16, -0.56);
  ribbon.lineTo(0, -0.72);
  ribbon.closePath();
  part(book, new ShapeGeometry(ribbon), colors.orange, [-1.48, -0.15, 2]).rotation.x = -1.08;
  return book;
}
