import type { NotebookContent } from '../content/scientists';
import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  MeshStandardMaterial,
  PlaneGeometry,
  Shape,
  ShapeGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { binding, pageEdges } from '../art/binding';
import { pageHeight, pageWidth } from './page';

export const width = pageWidth + 0.14;
const height = pageHeight + 0.23;
const navy = 0x09375b;

export function cover(front: boolean, content: NotebookContent) {
  const side = front ? -1 : 1;
  const half = new Group();
  const cloth = new MeshStandardMaterial({ color: navy });
  const board = new Mesh(new RoundedBoxGeometry(width, height, 0.13, 4, 0.06), cloth);
  board.position.set((side * width) / 2, 0, -0.32);
  const print = new Mesh(
    new PlaneGeometry(width - 0.095, height - 0.095),
    new MeshStandardMaterial({ map: binding(front, content) }),
  );
  print.rotation.y = Math.PI;
  print.position.set((side * width) / 2, 0, -0.386);

  const edges = new MeshStandardMaterial({ map: pageEdges() });
  const paper = new MeshStandardMaterial({ color: 0xf8ebd0 });
  const block = new BoxGeometry(pageWidth - 0.04, pageHeight - 0.035, 0.22);
  // On the four cut edges the stripes run along the page, across its depth.
  const uv = block.getAttribute('uv');
  const positions = block.getAttribute('position');
  for (let i = 0; i < 16; i++) uv.setY(i, positions.getZ(i) / 0.22 + 0.5);
  const stack = new Mesh(block, [edges, edges, edges, edges, paper, paper]);
  stack.position.set((side * (pageWidth - 0.04)) / 2, 0, -0.145);
  half.add(board, print, stack);
  return half;
}

export function spine() {
  const mesh = new Mesh(
    new CylinderGeometry(0.38, 0.38, height - 0.07, 36),
    new MeshStandardMaterial({ color: navy }),
  );
  const foil = new MeshStandardMaterial({ color: 0xe0ac56 });
  const band = new CylinderGeometry(0.385, 0.385, 0.026, 36, 1, true);
  for (const y of [-1.77, -1.68, 1.68, 1.77]) {
    const stripe = new Mesh(band, foil);
    stripe.position.y = y;
    mesh.add(stripe);
  }
  return mesh;
}

export function ribbon() {
  const tail = new Shape();
  tail.moveTo(-0.046, 2.01);
  tail.lineTo(0.045, 2.01);
  tail.lineTo(0.046, -1.96);
  tail.bezierCurveTo(0.09, -2.16, -0.06, -2.26, -0.05, -2.51);
  tail.lineTo(-0.135, -2.425);
  tail.lineTo(-0.22, -2.49);
  tail.bezierCurveTo(-0.23, -2.3, -0.015, -2.17, -0.046, -1.96);
  tail.closePath();
  const geometry = new ShapeGeometry(tail);
  const positions = geometry.getAttribute('position');
  for (let i = 0; i < positions.count; i++) {
    const t = Math.max(0, -positions.getY(i) - 2);
    positions.setZ(i, 0.068 - 0.28 * Math.sin(t * 4));
  }
  geometry.computeVertexNormals();
  return new Mesh(geometry, new MeshStandardMaterial({ color: 0xff8000, side: DoubleSide }));
}
