import { Group, Shape } from 'three';
import {
  block,
  colors,
  disc,
  dot,
  emblem,
  path,
  place,
  spark,
  type Point,
  type TrackModel,
} from './parts';

function cloudSymbol(parent: Group) {
  const cloud = place(parent, new Group(), [-0.36, 2.47, -0.22]);
  cloud.rotation.y = 0.2;
  const shape = new Shape();
  shape.moveTo(-0.83, 0);
  shape.bezierCurveTo(-1.5, 0, -1.53, 0.98, -0.83, 1);
  shape.bezierCurveTo(-0.62, 1.89, 0.53, 1.83, 0.69, 1.04);
  shape.bezierCurveTo(1.46, 1.1, 1.48, 0, 0.86, 0);
  shape.closePath();
  emblem(cloud, shape, colors.azure, 0.38, [0, 0, -0.32]);
  emblem(cloud, shape, colors.gold, 0.04, [0, 0, 0.06]);
  emblem(cloud, shape, colors.white, 0.1, [0, 0.045, 0.11]).scale.set(0.93, 0.93, 1);
  const network: Point[] = [
    [-0.88, 0.48, 0.26],
    [-0.42, 0.77, 0.26],
    [0, 0.51, 0.26],
    [0.42, 0.91, 0.26],
    [0.85, 0.5, 0.26],
  ];
  path(cloud, colors.blue, 0.017, network);
  for (const node of network) dot(cloud, colors.copper, 0.063, node);
  spark(cloud, [0, 0.54, 0.35], 0.21);
  spark(cloud, [-1.56, 1.14, 0], 0.15);
  spark(cloud, [1.48, 0.96, 0], 0.1);
  return cloud;
}

function shield(parent: Group) {
  const badge = place(parent, new Group(), [1.05, 1.15, 0.98]);
  badge.rotation.y = 0.55;
  const shape = new Shape();
  shape.moveTo(0, 0.89);
  shape.quadraticCurveTo(0.32, 0.65, 0.76, 0.58);
  shape.bezierCurveTo(0.76, -0.14, 0.7, -0.62, 0, -0.98);
  shape.bezierCurveTo(-0.7, -0.62, -0.76, -0.14, -0.76, 0.58);
  shape.quadraticCurveTo(-0.32, 0.65, 0, 0.89);
  emblem(badge, shape, colors.blue, 0.18, [0, 0, -0.17]);
  emblem(badge, shape, colors.gold, 0.045, [0, 0, 0.03]).scale.set(0.96, 0.96, 1);
  emblem(badge, shape, colors.blue, 0.055, [0, 0, 0.092]).scale.set(0.85, 0.85, 1);
  const check = new Shape();
  check.moveTo(-0.4, -0.01);
  for (const [x, y] of [
    [-0.29, 0.1],
    [-0.1, -0.09],
    [0.28, 0.32],
    [0.4, 0.21],
    [-0.1, -0.32],
  ])
    check.lineTo(x, y);
  check.closePath();
  emblem(badge, check, colors.white, 0.04, [0, 0, 0.19]);
  return badge;
}

export function cloudModel(): TrackModel {
  const group = new Group();
  const server = place(group, new Group(), [-0.42, 0, -0.25]);
  block(server, colors.navy, [2.03, 2.03, 1.47], [0, 1.025, 0], 0.13);
  for (let i = 0; i < 3; i++) {
    const y = 0.42 + i * 0.65;
    block(server, colors.blue, [2.36, 0.6, 1.78], [0, y, 0], 0.11);
    block(server, colors.navy, [2.11, 0.36, 0.06], [0, y, 0.88]);
    for (let j = 0; j < 6; j++)
      block(server, colors.gold, [0.047, 0.19, 0.048], [-0.87 + j * 0.105, y, 0.92], 0);
    for (let j = 0; j < 3; j++)
      dot(server, j === 0 ? colors.orange : colors.white, 0.066, [0.34 + j * 0.21, y, 0.91]);
    block(server, colors.gold, [2.32, 0.045, 1.74], [0, y + 0.283, 0]);
  }
  const cloud = cloudSymbol(group);
  const badge = shield(group);
  const nodes: Point[] = [
    [-1.83, 0, 1.66],
    [-1.86, 0, -1.64],
    [1.82, 0, -1.57],
    [1.92, 0, 0.43],
    [0, 0, 1.77],
  ];
  const links = nodes.map(([x, , z]) => {
    const curve = path(group, colors.copper, 0.023, [
      [-0.45, 0.03, 0],
      [x * 0.69, 0.03, z * 0.5],
      [x, 0.03, z * 0.68],
      [x, 0.03, z],
    ]);
    disc(group, colors.blue, 0.213, 0.105, [x, 0.06, z]);
    disc(group, colors.gold, 0.178, 0.055, [x, 0.132, z]);
    dot(group, colors.orange, 0.106, [x, 0.16, z]);
    return { curve, pulse: spark(group, [x, 0.045, z], 0.12) };
  });
  return {
    group,
    update(time) {
      cloud.position.y = 2.46 + 0.07 * Math.sin(time * 1.05);
      badge.position.y = 1.18 + 0.055 * Math.cos(time * 1.2);
      links.forEach(({ curve, pulse }, i) =>
        curve.getPointAt((time * 0.32 + i * 0.31) % 1, pulse.position),
      );
    },
  };
}
