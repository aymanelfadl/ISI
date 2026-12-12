import {
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  SRGBColorSpace,
  WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export function createBoardScene(canvas: HTMLCanvasElement, slate: HTMLCanvasElement) {
  const context = canvas.getContext('webgl2', { alpha: true, antialias: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  const camera = new OrthographicCamera(-480, 480, 285, -285, 1, 2500);
  camera.position.z = 1200;
  const scene = new Scene();
  const board = new Group();
  scene.add(board);
  const light = new DirectionalLight(0xfff9f2, 2);
  light.position.set(-3, 6, 5);
  scene.add(new HemisphereLight(0xffffff, 0xbcdaef, 2.2), light);
  const texture = new CanvasTexture(slate);
  texture.colorSpace = SRGBColorSpace;
  texture.generateMipmaps = false;
  const display = new Mesh(new PlaneGeometry(900, 500), new MeshBasicMaterial({ map: texture }));
  board.add(display);

  function block(
    parent: Group,
    w: number,
    h: number,
    d: number,
    color: number,
    x: number,
    y: number,
    z: number,
  ) {
    const mesh = new Mesh(
      new RoundedBoxGeometry(w, h, d, 2, Math.min(5, h / 3, d / 3)),
      new MeshStandardMaterial({ color, roughness: 0.75 }),
    );
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  // The tray and aluminium frame sit just in front of the drawing surface.
  block(board, 937, 537, 29, 0x123950, 0, 0, -19);
  block(board, 930, 530, 11, 0xc6d8e3, 0, 0, -6);
  block(board, 910, 510, 6, 0x1c3a4d, 0, 0, -3.2);
  for (const x of [-456, 456])
    for (const y of [-255, 255]) {
      block(board, 25, 19, 9, 0x143957, x, y, 1);
    }
  block(board, 740, 18, 42, 0x224a65, 0, -252, 12);
  block(board, 749, 11, 10, 0x95b8cc, 0, -249, 35);
  for (const [x, color] of [
    [-280, 0xfffcf3],
    [-192, 0xff9135],
    [-117, 0x8cdcff],
  ]) {
    const stick = new Mesh(new CylinderGeometry(6, 6, 64, 16), new MeshStandardMaterial({ color }));
    stick.rotation.z = Math.PI / 2;
    stick.position.set(x, -237, 15);
    board.add(stick);
  }

  const chalk = new Mesh(
    new CylinderGeometry(6, 7, 69, 18),
    new MeshStandardMaterial({ color: 0xfffcf4 }),
  );
  chalk.rotation.z = -0.9;
  board.add(chalk);
  const eraser = new Group();
  block(eraser, 132, 31, 16, 0x092b42, 0, 0, 0);
  block(eraser, 127, 26, 22, 0xe39952, 0, 0, 14);
  block(eraser, 95, 5, 4, 0xc17737, 0, 0, 25);
  board.add(eraser);
  board.rotation.x = -0.085;
  const resize = new ResizeObserver(() => {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
    renderer.render(scene, camera);
  });
  resize.observe(canvas);

  return {
    render(yaw: number, tip?: { x: number; y: number }, wipe?: { x: number; y: number }) {
      board.rotation.y = yaw;
      chalk.visible = !!tip;
      if (tip) chalk.position.set(tip.x - 450 + 26, 250 - tip.y + 21, 13);
      eraser.rotation.z = wipe ? Math.PI / 2 : 0;
      eraser.scale.setScalar(wipe ? 1.3 : 1);
      if (wipe) eraser.position.set(wipe.x - 450, 250 - wipe.y, 16);
      else eraser.position.set(262, -227, 14);
      texture.needsUpdate = true;
      renderer.render(scene, camera);
    },
    dispose() {
      resize.disconnect();
      texture.dispose();
      scene.traverse((item) => {
        if (item instanceof Mesh) {
          item.geometry.dispose();
          item.material.dispose();
        }
      });
      renderer.dispose();
    },
  };
}
