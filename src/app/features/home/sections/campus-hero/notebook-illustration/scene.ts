import type { NotebookContent } from './content/scientists';
import { gsap } from 'gsap';
import {
  DirectionalLight,
  HemisphereLight,
  Mesh,
  PerspectiveCamera,
  PCFShadowMap,
  Scene,
  WebGLRenderer,
} from 'three';
import { finishReading, introduce, moveCover, pose, turnPage, writeQuote } from './animation';
import { createNotebook } from './models/notebook';

export function createScene(
  canvas: HTMLCanvasElement,
  context: WebGL2RenderingContext,
  content: NotebookContent,
) {
  const renderer = new WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  // Fit the open spread at z = 0, leaving headroom for the curling page edges.
  const distance = 24;
  const fov = (2 * Math.atan(3.04 / distance) * 180) / Math.PI;
  const camera = new PerspectiveCamera(fov, 7.68 / 6.08, 0.1, 110);
  camera.position.set(0, 0.48, distance);
  const light = new DirectionalLight(0xfff9f2, 1.65);
  light.position.set(-4, 5, 9);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.normalBias = 0.012;
  light.shadow.intensity = 0.56;
  light.shadow.radius = 5;
  let pendingDraw = 0;
  const draw = () => {
    if (pendingDraw) cancelAnimationFrame(pendingDraw);
    pendingDraw = 0;
    renderer.render(scene, camera);
  };
  const timeline = gsap.timeline({ paused: true, onUpdate: draw });
  const notebook = createNotebook(() => {
    // Portraits can finish decoding together or during an animation frame.
    if (!timeline.isActive() && !pendingDraw) pendingDraw = requestAnimationFrame(draw);
  }, content);
  notebook.book.traverse((item) => {
    if (item instanceof Mesh) item.castShadow = item.receiveShadow = true;
  });
  scene.add(notebook.book, light, new HemisphereLight(0xf6fbff, 0xd8e5fe, 1.95));

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  function finish() {
    timeline.progress(1).pause();
  }
  function resetTimeline() {
    finish();
    timeline.clear().pause(0);
  }
  function play(done?: () => void) {
    timeline.eventCallback('onComplete', done ?? null);
    if (motion.matches) finish();
    else if (visible) timeline.play(0);
  }
  // Wait for the book to enter the viewport. Scrolling away only pauses playback.
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting && (entry.intersectionRatio >= 0.5 || timeline.time() > 0);
      if (timeline.progress() < 1) timeline.paused(!visible);
    },
    { threshold: [0, 0.5] },
  );
  observer.observe(canvas);
  motion.addEventListener('change', finish);
  function size() {
    const ratio = Math.min(2.5, Math.max(1.5, devicePixelRatio));
    const { clientWidth: width, clientHeight: height } = canvas;
    if (
      canvas.width === Math.floor(width * ratio) &&
      canvas.height === Math.floor(height * ratio) &&
      renderer.getPixelRatio() === ratio
    )
      return false;
    renderer.setDrawingBufferSize(width, height, ratio);
    return true;
  }
  const resize = new ResizeObserver(() => {
    if (size()) draw();
  });
  resize.observe(canvas);

  return {
    start(done: () => void) {
      size();
      if (!motion.matches) {
        introduce(timeline, notebook);
        play(done);
      } else {
        notebook.spread(0);
        pose(notebook, 0);
        done();
      }
      draw();
    },
    finish,
    toggle(close: boolean, index: number) {
      resetTimeline();
      moveCover(timeline, notebook, close ? 'front' : 'open');
      if (!close && !motion.matches) writeQuote(timeline, notebook, index);
      play();
      if (!close) notebook.prepare(index + 1);
    },
    endReading(done: () => void) {
      resetTimeline();
      finishReading(timeline, notebook);
      play(done);
    },
    turn(current: number, next: number, forward: boolean) {
      resetTimeline();
      turnPage(timeline, notebook, current, next, forward);
      if (!motion.matches) writeQuote(timeline, notebook, next);
      play();
      notebook.prepare(next + (forward ? 1 : -1));
    },
    dispose() {
      observer.disconnect();
      resize.disconnect();
      motion.removeEventListener('change', finish);
      if (pendingDraw) cancelAnimationFrame(pendingDraw);
      timeline.kill();
      notebook.dispose();
      scene.traverse((item) => {
        if (item instanceof Mesh) {
          item.geometry.dispose();
          const materials = Array.isArray(item.material) ? item.material : [item.material];
          for (const material of materials) {
            material.map?.dispose();
            material.dispose();
          }
        }
      });
      light.shadow.dispose();
      renderer.dispose();
    },
  };
}
