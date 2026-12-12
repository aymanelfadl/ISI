import { Group } from 'three';
import { block, colors, path, place, type Point, type TrackModel } from './parts';

function codeSymbol(parent: Group) {
  const slash = block(parent, colors.orange, [0.105, 0.86, 0.08], [0, 0, 0.81]);
  slash.rotation.z = -0.28;
  for (const side of [-1, 1]) {
    for (const slope of [-1, 1]) {
      const stroke = block(
        parent,
        colors.white,
        [0.39, 0.1, 0.08],
        [side * 0.43, slope * 0.125, 0.81],
      );
      stroke.rotation.z = -side * slope * 0.74;
    }
  }
}

export function softwareModel(): TrackModel {
  const group = new Group();
  const positions: Point[] = [
    [-0.76, 0.79, 0.76],
    [0.86, 0.79, 0.76],
    [-0.76, 0.79, -0.86],
    [0.86, 0.79, -0.86],
    [-0.76, 2.44, 0.76],
    [-0.76, 2.44, -0.86],
  ];
  const modules = positions.map((at, i) => {
    const node = place(group, new Group(), at);
    const color = [colors.azure, colors.ice, colors.blue, colors.sky, colors.blue, colors.ice][i];
    block(node, color, [1.53, 1.53, 1.53], [0, 0, 0], 0.11);
    if (i === 4) codeSymbol(node);
    return node;
  });
  for (const x of [-1.9, 1.9]) {
    path(group, colors.sky, 0.024, [
      [0, 0.03, 0],
      [x, 0.03, 0],
      [x, 0.03, 1.8],
      [x * 0.56, 0.03, 1.8],
    ]);
    block(group, colors.orange, [0.19, 0.08, 0.19], [x * 0.56, 0.06, 1.8]);
  }
  const pieces = Array.from({ length: 8 }, (_, i) => {
    const x = 0.48 + (i % 2) * 0.76;
    const z = -1.25 + (i % 4 < 2 ? 0 : 0.76);
    const y = 2.01 + (i < 4 ? 0 : 0.76);
    const color = [colors.blue, colors.azure, colors.white, colors.orange][i % 4];
    const piece = block(group, color, [0.68, 0.68, 0.68], [x, y, z], 0.07);
    // Each piece slides outward from its own corner of the assembled cube.
    const direction = [i % 2 ? 0.44 : 0, i < 4 ? 0.08 : 0.52, i % 4 < 2 ? -0.22 : 0.51];
    return { piece, origin: piece.position.clone(), direction };
  });
  return {
    group,
    update(time) {
      const lift = 0.5 - 0.5 * Math.cos(time * 1.35);
      modules[4].position.y = 2.44 + 0.14 * lift;
      pieces.forEach(({ piece, origin, direction }, i) => {
        const offset = Math.pow(0.5 - 0.5 * Math.cos(time * 1.35 - i * 0.17), 2);
        piece.position.fromArray(direction).multiplyScalar(offset).add(origin);
      });
    },
  };
}
