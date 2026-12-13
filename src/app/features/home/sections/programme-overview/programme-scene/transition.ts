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

// A shared cut through both models keeps the notebook visible during the change.
export function createTransition(stage: Group, cloud: Group, data: Group) {
  const cut = new Plane(new Vector3(0, -1, 0), 5);
  for (const model of [cloud, data]) {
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
  dust.visible = data.visible = false;

  // Travel in either direction along one timeline, including during rapid selections.
  let progress = 0;
  let target = 0;
  function update(delta: number) {
    if (progress === target) return;
    progress += MathUtils.clamp(target - progress, -delta / 1.6, delta / 1.6);
    cloud.visible = progress < 0.5;
    data.visible = !cloud.visible;
    dust.visible = progress > 0 && progress < 1;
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
    select(showData: boolean) {
      target = showData ? 1 : 0;
    },
  };
}
