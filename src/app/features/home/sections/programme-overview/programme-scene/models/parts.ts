import {
  BoxGeometry,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  Shape,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const colors = {
  navy: 0x082942,
  blue: 0x0a4a7a,
  azure: 0x247ec0,
  sky: 0x72c3ee,
  ice: 0xc6e4f7,
  white: 0xf5fbff,
  orange: 0xff7926,
};
export type Point = [number, number, number];
export interface TrackModel {
  group: Group;
  update(time: number): void;
}

export function place<T extends Object3D>(parent: Group, item: T, position: Point) {
  item.position.set(...position);
  parent.add(item);
  return item;
}

export function part(parent: Group, shape: BufferGeometry, color: number, at: Point) {
  const material = new MeshStandardMaterial({ color, roughness: 0.63 });
  if (color === colors.orange) material.emissive = new Color(0x6a2000);
  const mesh = new Mesh(shape, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return place(parent, mesh, at);
}

export function block(parent: Group, color: number, size: Point, at: Point, radius = 0.04) {
  const geometry = radius ? new RoundedBoxGeometry(...size, 1, radius) : new BoxGeometry(...size);
  return part(parent, geometry, color, at);
}

export function disc(parent: Group, color: number, radius: number, height: number, at: Point) {
  return part(parent, new CylinderGeometry(radius, radius, height, 36), color, at);
}

export function dot(parent: Group, color: number, radius: number, at: Point) {
  return part(parent, new SphereGeometry(radius, 16, 12), color, at);
}

export function path(parent: Group, color: number, radius: number, points: Point[]) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  part(parent, new TubeGeometry(curve, 40, radius, 8), color, [0, 0, 0]);
  return curve;
}

export function emblem(parent: Group, outline: Shape, color: number, depth: number, at: Point) {
  const geometry = new ExtrudeGeometry(outline, {
    depth,
    curveSegments: 24,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 3,
  });
  return part(parent, geometry, color, at);
}

export function platform() {
  const group = new Group();
  block(group, colors.blue, [4.48, 0.22, 4.08], [0, -0.22, 0], 0.1);
  block(group, colors.sky, [4.54, 0.05, 4.14], [0, -0.15, 0]);
  block(group, 0xcbdce9, [4.65, 0.18, 4.25], [0, -0.09, 0], 0.085);
  for (let i = 0; i < 3; i++) {
    block(
      group,
      i === 0 ? colors.orange : colors.sky,
      [0.16, 0.045, 0.03],
      [-1.7 + i * 0.22, -0.08, 2.12],
    );
  }
  return group;
}
