import {
  DirectionalLight,
  Group,
  HemisphereLight,
  InstancedMesh,
  MathUtils,
  Mesh,
  OrthographicCamera,
  PCFShadowMap,
  Scene,
  WebGLRenderer,
} from 'three';
import { cloudModel } from './models/cloud';
import { dataScienceModel } from './models/data-science';
import { softwareModel } from './models/software-engineering';
import { platform } from './models/parts';
import { createTransition } from './transition';

export function createScene(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const camera = new OrthographicCamera(-3.96, 3.96, 3.21, -3.21, 0.1, 50);
  camera.position.set(5.3, 6.55, 9);
  camera.lookAt(0, 1.29, 0);
  const key = new DirectionalLight(0xfff8ef, 1.9);
  key.position.set(-3, 7, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.024;
  key.shadow.intensity = 0.57;
  key.shadow.radius = 6;
  const rim = new DirectionalLight(0xcbeaff, 1.0);
  rim.position.set(4, 4, -5);
  scene.add(new HemisphereLight(0xf1f8ff, 0xb4cbe6, 1.7), key, rim);

  const stage = new Group();
  scene.add(stage);
  stage.add(platform());
  const models = { crs: cloudModel(), sd: dataScienceModel(), gl: softwareModel() };
  const transition = createTransition(stage);
  let current = models.crs;
  for (const model of Object.values(models)) {
    model.group.visible = model === current;
    model.update(0);
    stage.add(model.group);
  }

  let elapsed = 0;
  let previous = 0;
  let tiltX = 0;
  let tiltY = 0;
  function render(now: number) {
    const delta = Math.min((now - previous) / 1000, 0.05);
    previous = now;
    elapsed += delta;
    stage.rotation.y = MathUtils.damp(
      stage.rotation.y,
      tiltY + 0.045 * Math.sin(elapsed * 0.6),
      5,
      delta,
    );
    stage.rotation.x = MathUtils.damp(stage.rotation.x, tiltX, 5, delta);
    current.update(elapsed);
    renderer.render(scene, camera);
  }
  const observer = new IntersectionObserver(([entry]) => {
    renderer.setAnimationLoop(entry.isIntersecting ? render : null);
    transition.timeline.paused(!entry.isIntersecting);
  });
  observer.observe(canvas);
  const resize = new ResizeObserver(() => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  });
  resize.observe(canvas);

  return {
    select(track: string) {
      const next = models[track as keyof typeof models] ?? models.crs;
      if (next === current) return;
      for (const model of Object.values(models)) model.group.visible = false;
      transition.play(current.group, next.group);
      current = next;
    },
    tilt(x: number, y: number) {
      tiltY = x * 0.29;
      tiltX = y * 0.09;
    },
    dispose() {
      observer.disconnect();
      resize.disconnect();
      renderer.setAnimationLoop(null);
      transition.timeline.kill();
      scene.traverse((item) => {
        if (item instanceof Mesh) {
          item.geometry.dispose();
          item.material.dispose();
        }
        if (item instanceof InstancedMesh) item.dispose();
      });
      key.shadow.dispose();
      renderer.dispose();
    },
  };
}
