import { CanvasTexture, SRGBColorSpace } from 'three';

export type Pen = CanvasRenderingContext2D;
export const ink = '#123d67';
export const orange = '#ed760b';
export const gold = '#efc47a';

export function surface(width = 800, height = 1000) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const pen = canvas.getContext('2d')!;
  pen.lineJoin = pen.lineCap = 'round';
  pen.textAlign = 'center';
  return pen;
}

export function texture(pen: Pen) {
  const map = new CanvasTexture(pen.canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 4;
  return map;
}

export function stroke(pen: Pen, path: string, color = ink, width = 3) {
  pen.strokeStyle = color;
  pen.lineWidth = width;
  pen.stroke(new Path2D(path));
}

export function dot(pen: Pen, x: number, y: number, radius: number, color = orange) {
  pen.fillStyle = color;
  pen.beginPath();
  pen.arc(x, y, radius, 0, Math.PI * 2);
  pen.fill();
}

export function star(pen: Pen, x: number, y: number, size: number, color = orange) {
  pen.save();
  pen.translate(x, y);
  pen.scale(size / 20, size / 20);
  pen.fillStyle = color;
  pen.fill(new Path2D('M0 -24 Q2 -2 19 0 Q2 2 0 24 Q-2 2 -19 0 Q-2 -2 0 -24'));
  pen.restore();
}
