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
  ShapeGeometry,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const colors = {
  navy: 0x153c60,
  blue: 0x16517e,
  azure: 0x286995,
  sky: 0x6694ae,
  ice: 0xb6cede,
  white: 0xf8ebd0,
  gold: 0xefc47a,
  copper: 0xc57941,
  orange: 0xff8000,
};
export type Point = [number, number, number];
export interface TrackModel {
  group: Group;
  update(time: number): void;
}

export function place<T extends Object3D>(parent: Object3D, item: T, position: Point) {
  item.position.set(...position);
  parent.add(item);
  return item;
}

export function part(parent: Object3D, shape: BufferGeometry, color: number, at: Point) {
  const metal = color === colors.gold || color === colors.copper;
  const material = new MeshStandardMaterial({
    color,
    roughness: metal ? 0.38 : 0.76,
    metalness: metal ? 0.12 : 0,
  });
  if (color === colors.orange) material.emissive = new Color(0xff6800).multiplyScalar(0.7);
  const mesh = new Mesh(shape, material);
  mesh.castShadow = mesh.receiveShadow = true;
  return place(parent, mesh, at);
}

export function block(parent: Object3D, color: number, size: Point, at: Point, radius = 0.04) {
  const geometry = radius ? new RoundedBoxGeometry(...size, 1, radius) : new BoxGeometry(...size);
  return part(parent, geometry, color, at);
}

export function disc(parent: Object3D, color: number, radius: number, height: number, at: Point) {
  return part(parent, new CylinderGeometry(radius, radius, height, 36), color, at);
}

export function dot(parent: Object3D, color: number, radius: number, at: Point) {
  return part(parent, new SphereGeometry(radius, 16, 12), color, at);
}

export function path(parent: Object3D, color: number, radius: number, points: Point[]) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)));
  part(parent, new TubeGeometry(curve, 40, radius, 8), color, [0, 0, 0]);
  return curve;
}

export function emblem(parent: Object3D, outline: Shape, color: number, depth: number, at: Point) {
  const geometry = new ExtrudeGeometry(outline, {
    depth,
    curveSegments: 24,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 3,
  });
  return part(parent, geometry, color, at);
}

export function spark(parent: Object3D, at: Point, size: number) {
  const star = new Shape();
  star.moveTo(0, 1);
  star.quadraticCurveTo(0.1, 0.1, 0.74, 0);
  star.quadraticCurveTo(0.1, -0.1, 0, -1);
  star.quadraticCurveTo(-0.1, -0.1, -0.74, 0);
  star.quadraticCurveTo(-0.1, 0.1, 0, 1);
  const glint = part(parent, new ShapeGeometry(star), colors.gold, at);
  glint.rotation.y = 0.54;
  glint.scale.setScalar(size);
  glint.castShadow = false;
  glint.material.emissive.setHex(0xff9b26).multiplyScalar(0.45);
  return glint;
}
