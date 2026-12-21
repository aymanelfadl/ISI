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
import { softwareModel } from './models/software-engineering';
import { cloudModel } from './models/cloud';
import { dataScienceModel } from './models/data-science';
import { notebook } from './models/notebook';
import { createTransition } from './transition';

export function createScene(canvas: HTMLCanvasElement, context: WebGL2RenderingContext) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.localClippingEnabled = true;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const camera = new OrthographicCamera(-3.96, 3.96, 3.21, -3.21, 0.1, 50);
  camera.position.set(5.3, 6.55, 9);
  camera.lookAt(0, 1.29, 0);
  const key = new DirectionalLight(0xfff9f2, 1.65);
  key.position.set(1, 6, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.024;
  key.shadow.intensity = 0.42;
  key.shadow.radius = 6;
  const rim = new DirectionalLight(0xf6fbff, 0.65);
  rim.position.set(4, 4, -5);
  scene.add(new HemisphereLight(0xf6fbff, 0xd8e5fe, 2.05), key, rim);

  const stage = new Group();
  scene.add(stage);
  stage.add(notebook());
  const models = { crs: cloudModel(), sd: dataScienceModel(), gl: softwareModel() };
  for (const model of Object.values(models)) {
    model.update(0);
    stage.add(model.group);
  }
  const transition = createTransition(stage, models.crs.group, models.sd.group, models.gl.group);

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
    stage.position.y = 0.065 * Math.sin(elapsed * 0.88);
    transition.update(delta);
    if (models.crs.group.visible) models.crs.update(elapsed);
    if (models.sd.group.visible) models.sd.update(elapsed);
    if (models.gl.group.visible) models.gl.update(elapsed);
    renderer.render(scene, camera);
  }
  const observer = new IntersectionObserver(([entry]) => {
    renderer.setAnimationLoop(entry.isIntersecting ? render : null);
  });
  observer.observe(canvas);
  const resize = new ResizeObserver(() => {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  });
  resize.observe(canvas);

  return {
    select(track: string) {
      transition.select(models[track === 'gl' || track === 'sd' ? track : 'crs'].group);
    },
    tilt(x: number, y: number) {
      tiltY = x * 0.29;
      tiltX = y * 0.06;
    },
    dispose() {
      observer.disconnect();
      resize.disconnect();
      renderer.setAnimationLoop(null);
      scene.traverse((item) => {
        if (item instanceof Mesh) {
          item.geometry.dispose();
          item.material.map?.dispose();
          item.material.dispose();
        }
        if (item instanceof InstancedMesh) item.dispose();
      });
      key.shadow.dispose();
      renderer.dispose();
    },
  };
}
