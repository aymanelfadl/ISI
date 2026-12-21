import {
  Color,
  Group,
  InstancedMesh,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  Object3D,
  OctahedronGeometry,
  Plane,
  Vector3,
} from 'three';
import { colors } from './models/parts';

// A shared cut through all models keeps the notebook visible during the change.
export function createTransition(stage: Group, initial: Group, ...others: Group[]) {
  const cut = new Plane(new Vector3(0, -1, 0), 5);
  for (const model of [initial, ...others]) {
    model.traverse((mesh) => {
      if (!(mesh instanceof Mesh)) return;
      mesh.material.clippingPlanes = [cut];
      mesh.material.clipShadows = true;
    });
  }

  const dust = new InstancedMesh(new OctahedronGeometry(), new MeshBasicMaterial(), 360);
  const grain = new Object3D();
  const palette = [colors.blue, colors.gold, colors.copper, colors.white];
  for (let i = 0; i < dust.count; i++) {
    dust.setColorAt(i, new Color(palette[i % palette.length]));
  }
  dust.frustumCulled = false;
  stage.add(dust);
  dust.visible = false;
  for (const model of others) model.visible = false;

  // Swap only when fully clipped. Selecting the visible model reverses the cut.
  let current = initial;
  let target = initial;
  let progress = 0;
  function update(delta: number) {
    if (current === target && progress === 0) return;
    progress = MathUtils.clamp(progress + (current === target ? -delta : delta) / 1.6, 0, 0.5);
    if (progress === 0.5) {
      current.visible = false;
      current = target;
      current.visible = true;
    }
    dust.visible = progress > 0;
    if (!dust.visible) {
      cut.normal.set(0, -1, 0);
      cut.constant = 5;
      return;
    }

    const spread = Math.sin(progress * Math.PI);
    const height = 4.6 * Math.abs(2 * progress - 1);
    stage.updateWorldMatrix(true, false);
    cut.normal.set(0, -1, 0);
    cut.constant = height;
    cut.applyMatrix4(stage.matrixWorld);

    for (let i = 0; i < dust.count; i++) {
      const angle = i * 2.4 + progress * 3.6;
      const radius = (0.32 + (i % 23) * 0.08) * (0.5 + 0.5 * spread);
      const lift = (i % 31) / 30;
      grain.position.set(
        Math.cos(angle) * radius,
        height * 0.78 + lift * (3.6 - height * 0.78),
        Math.sin(angle) * radius,
      );
      const size = spread * (0.014 + (i % 6) * 0.008);
      grain.scale.set(size, size * (i % 7 === 0 ? 2.3 : 1.1), size);
      grain.updateMatrix();
      dust.setMatrixAt(i, grain.matrix);
    }
    dust.instanceMatrix.needsUpdate = true;
  }
  return {
    update,
    select(model: Group) {
      target = model;
    },
  };
}
