import { gsap } from 'gsap';
import {
  BoxGeometry,
  Color,
  Group,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  Vector3,
} from 'three';
import { colors } from './models/parts';

// Each model breaks into the same set of small cubes before the next one assembles.
export function createTransition(stage: Group) {
  const fragments = new InstancedMesh(new BoxGeometry(), new MeshStandardMaterial(), 160);
  fragments.visible = false;
  fragments.frustumCulled = false;
  stage.add(fragments);
  const cube = new Object3D();
  const palette = [colors.blue, colors.ice, colors.sky, colors.azure, colors.orange];
  const spread = Array.from({ length: fragments.count }, (_, i) => {
    fragments.setColorAt(i, new Color(palette[i % palette.length]));
    const angle = i * 2.4;
    const radius = 0.72 + (1.55 * (i % 11)) / 10;
    return new Vector3(Math.cos(angle) * radius, (i % 17) / 5 - 1.35, Math.sin(angle) * radius);
  });

  const up = new Vector3(0, 1, 0);
  const timeline = gsap.timeline({ paused: true });
  function play(from: Group, to: Group) {
    timeline.clear().pause(0);
    from.visible = true;
    to.visible = false;
    const phase = { value: 0 };
    timeline
      .to(phase, {
        value: 1,
        duration: 1.45,
        ease: 'none',
        onUpdate() {
          const t = phase.value;
          const dispersal = Math.sin(Math.PI * t);
          from.visible = t < 0.42;
          to.visible = t >= 0.42;
          // Keep the centre of the shrinking model at the heart of the particle cloud.
          const model = from.visible ? from : to;
          const scale = from.visible ? 1 - Math.pow(t / 0.42, 2) : 1 - Math.pow((1 - t) / 0.58, 3);
          model.scale.setScalar(scale);
          model.position.y = 1.6 * (1 - scale);
          fragments.visible = true;
          for (let i = 0; i < spread.length; i++) {
            cube.position.copy(spread[i]).multiplyScalar(dispersal);
            cube.position.y += 1.6;
            cube.position.applyAxisAngle(up, t * 1.9);
            cube.rotation.set(t * 4 + i, t * 6, i);
            cube.scale.setScalar(dispersal ** 2 * (0.075 + 0.026 * (i % 5)));
            cube.updateMatrix();
            fragments.setMatrixAt(i, cube.matrix);
          }
          fragments.instanceMatrix.needsUpdate = true;
        },
        onComplete() {
          fragments.visible = false;
        },
      })
      .play();
  }
  return { play, timeline };
}
