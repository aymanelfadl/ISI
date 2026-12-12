import { Color, Group, InstancedMesh, MeshStandardMaterial, Object3D, SphereGeometry } from 'three';
import { block, colors, dot, path, type Point, type TrackModel } from './parts';

export function dataScienceModel(): TrackModel {
  const group = new Group();
  const heights = [0.76, 1.43, 1.08, 2.14, 2.88];
  const samples: Point[] = [];
  for (let i = 0; i < 9; i++) {
    const offset = (i - 4) * 0.47;
    block(group, colors.ice, [0.016, 0.012, 3.76], [offset, 0.008, 0], 0);
    block(group, colors.ice, [3.76, 0.012, 0.016], [0, 0.008, offset], 0);
  }
  const bars = heights.map((height, i) => {
    const x = (i - 2) * 0.82;
    const color = [colors.ice, colors.sky, colors.azure, colors.blue, colors.navy][i];
    const bar = block(group, color, [0.62, height, 0.85], [x, height / 2, -0.42], 0.07);
    const at: Point = [x, height + 0.52, -0.42];
    samples.push(at);
    dot(group, colors.orange, 0.125, at);
    dot(group, colors.white, 0.06, [x, at[1] + 0.04, -0.32]);
    return bar;
  });
  const trend = path(group, colors.orange, 0.038, samples);
  const marker = dot(group, colors.white, 0.06, samples[0]);

  // A single draw call for the whole moving surface of data points.
  const points = new InstancedMesh(new SphereGeometry(1, 8, 6), new MeshStandardMaterial(), 30 * 8);
  const particle = new Object3D();
  for (let i = 0; i < points.count; i++) {
    const tint = i % 17 === 0 ? colors.orange : i < 120 ? colors.sky : colors.blue;
    points.setColorAt(i, new Color(tint));
  }
  group.add(points);
  return {
    group,
    update(time) {
      trend.getPointAt((time * 0.21) % 1, marker.position);
      bars.forEach((bar, i) => {
        bar.scale.y = 0.97 + 0.03 * Math.sin(time * 1.9 + i);
        bar.position.y = (heights[i] * bar.scale.y) / 2;
      });
      for (let i = 0; i < points.count; i++) {
        const x = ((i % 30) - 14.5) * 0.132;
        const z = 0.3 + Math.floor(i / 30) * 0.2;
        const wave = Math.sin(x * 2.4 + z * 1.8 - time * 1.5);
        particle.position.set(x, 0.68 + wave * 0.27 + 0.16 * x, z);
        particle.scale.setScalar(i % 17 === 0 ? 0.06 : 0.039);
        particle.updateMatrix();
        points.setMatrixAt(i, particle.matrix);
      }
      points.instanceMatrix.needsUpdate = true;
    },
  };
}
