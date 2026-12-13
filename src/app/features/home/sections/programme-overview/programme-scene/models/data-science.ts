import { Color, Group, InstancedMesh, MeshStandardMaterial, Object3D, SphereGeometry } from 'three';
import { block, colors, dot, path, spark, type Point, type TrackModel } from './parts';

export function dataScienceModel(): TrackModel {
  const group = new Group();
  const heights = [0.76, 1.43, 1.08, 2.14, 2.88];
  const samples: Point[] = [];
  for (let i = 0; i < 9; i++) {
    const offset = (i - 4) * 0.39;
    block(group, colors.azure, [0.016, 0.012, 3.12], [offset, 0.008, 0], 0);
    block(group, colors.azure, [3.12, 0.012, 0.016], [0, 0.008, offset], 0);
  }
  const bars = heights.map((height, i) => {
    const x = (i - 2) * 0.82;
    const color = [colors.white, colors.sky, colors.azure, colors.blue, colors.navy][i];
    const bar = block(group, color, [0.62, height, 0.85], [x, height / 2, -0.42], 0.07);
    block(bar, colors.gold, [0.625, 0.045, 0.855], [0, height / 2 - 0.1, 0], 0.02);
    const at: Point = [x, height + 0.52, -0.42];
    samples.push(at);
    dot(group, colors.copper, 0.115, at);
    spark(group, [x + 0.07, at[1] + 0.065, -0.31], i === 4 ? 0.26 : 0.16);
    return bar;
  });
  const trend = path(group, colors.blue, 0.025, samples);
  const marker = dot(group, colors.orange, 0.079, samples[0]);

  // A single draw call for the whole moving surface of data points.
  const points = new InstancedMesh(new SphereGeometry(1, 8, 6), new MeshStandardMaterial(), 30 * 8);
  const particle = new Object3D();
  for (let i = 0; i < points.count; i++) {
    const tint = i % 17 === 0 ? colors.orange : i < 120 ? colors.gold : colors.white;
    points.setColorAt(i, new Color(tint));
  }
  group.add(points);
  return {
    group,
    update(time) {
      trend.getPointAt((time * 0.15) % 1, marker.position);
      bars.forEach((bar, i) => {
        bar.scale.y = 0.97 + 0.03 * Math.sin(time * 1.15 + i);
        bar.position.y = (heights[i] * bar.scale.y) / 2;
      });
      for (let i = 0; i < points.count; i++) {
        const x = ((i % 30) - 14.5) * 0.132;
        const z = 0.3 + Math.floor(i / 30) * 0.2;
        const wave = Math.sin(x * 2.4 + z * 1.8 - time * 0.95);
        particle.position.set(x, 0.68 + wave * 0.27 + 0.16 * x, z);
        particle.scale.setScalar(i % 17 === 0 ? 0.06 : 0.039);
        particle.updateMatrix();
        points.setMatrixAt(i, particle.matrix);
      }
      points.instanceMatrix.needsUpdate = true;
    },
  };
}
