import { gsap } from 'gsap';
import { Chalk, type Lesson } from './chalk';
import { createBoardScene } from './board-scene';

const width = 900;
const height = 500;
const resolution = 1.5;
function surface(canvas = document.createElement('canvas')) {
  canvas.width = width * resolution;
  canvas.height = height * resolution;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(resolution, resolution);
  return ctx;
}

function makeSlate() {
  const ctx = surface();
  const shade = ctx.createRadialGradient(400, 196, 0, 450, 250, 575);
  shade.addColorStop(0, '#12567c');
  shade.addColorStop(1, '#062e4d');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, ctx.canvas.width, ctx.canvas.height);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const grain = Math.random() * 13 - 6.5;
    for (let c = 0; c < 3; c++) pixels.data[i + c] += grain;
  }
  ctx.putImageData(pixels, 0, 0);
  ctx.fillStyle = 'rgba(201,235,255,.12)';
  for (let x = 18; x < width; x += 24)
    for (let y = 12; y < height; y += 24) ctx.fillRect(x, y, 2, 2);
  return ctx.canvas;
}

export function createSlate(canvas: HTMLCanvasElement, display: HTMLCanvasElement) {
  const ctx = surface(canvas);
  const background = makeSlate();
  const previous = surface();
  const scene = createBoardScene(display, canvas);
  display.hidden = !scene;
  canvas.hidden = !!scene;

  const ease = gsap.parseEase('power1.inOut');
  const eraseTime = 0.62;
  const drawTime = 2.1;
  let drawing: Chalk;
  let time = 0;
  let visible = false;
  let paused = false;
  let frame = 0;
  let last = 0;
  let tilt = 0;
  let yaw = 0;
  let complete = false;

  // Clear one horizontal strip per pass, alternating direction.
  function erase(progress: number) {
    const pass = Math.floor(progress * 3);
    const across = ease(progress * 3 - pass);
    const x = (pass % 2 ? 1 - across : across) * width;
    const y = (pass * height) / 3;
    ctx.drawImage(previous.canvas, 0, 0, width, height);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, width, y);
    ctx.rect(pass % 2 ? x : 0, y, pass % 2 ? width - x : x, height / 3 + 1);
    ctx.clip();
    ctx.drawImage(background, 0, 0, width, height);
    ctx.restore();
    return { x, y: y + height / 6 };
  }

  function paint() {
    if (time < 0) {
      const wipe = erase(1 + time / eraseTime);
      scene?.render(yaw, undefined, wipe);
      return;
    }
    // Reuse the finished diagram while the dots travel along its paths.
    if (complete) {
      ctx.drawImage(previous.canvas, 0, 0, width, height);
      drawing.animate(ctx, time - drawTime);
      scene?.render(yaw);
      return;
    }
    ctx.drawImage(background, 0, 0, width, height);
    const fraction = Math.min(1, time / drawTime);
    const tip = drawing.draw(ctx, fraction);
    if (fraction === 1) {
      previous.drawImage(canvas, 0, 0, width, height);
      complete = true;
      drawing.animate(ctx, time - drawTime);
    }
    scene?.render(yaw, fraction < 1 ? tip : undefined);
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    if (now - last < 32) return;
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    time += dt;
    yaw += (tilt - yaw) * 0.12;
    paint();
  }

  function sync() {
    cancelAnimationFrame(frame);
    if (!drawing || !visible) return;
    paint();
    if (!paused) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(display.hidden ? canvas : display);
  return {
    select(lesson: Lesson) {
      if (drawing) previous.drawImage(canvas, 0, 0, width, height);
      time = paused ? drawTime : drawing ? -eraseTime : 0;
      complete = false;
      drawing = new Chalk(lesson);
      sync();
    },
    pause(value: boolean) {
      if (paused && !value) {
        time = 0;
        complete = false;
      }
      paused = value;
      if (paused) {
        time = drawTime;
        yaw = 0;
      }
      sync();
    },
    turn(value: number) {
      tilt = value * 0.16;
    },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      scene?.dispose();
    },
  };
}
