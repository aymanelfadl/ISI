export const white = '#f2f8ff';
export const orange = '#ffac57';
export const blue = '#88d9ff';

export interface Lesson {
  heading: string;
  labels: string[];
  moduleTitle: string;
  definition: string;
  draw: (chalk: Chalk) => void;
}

type Point = { x: number; y: number };
type Stroke = {
  length: number;
  draw: (ctx: CanvasRenderingContext2D, progress: number) => Point | undefined;
};

// Lessons use the same 900 × 500 drawing area at every screen size.
export class Chalk {
  private strokes: Stroke[] = [];
  private flows: SVGPathElement[] = [];
  private length = 0;

  private labelIndex = 0;
  label(x: number, y: number, size: number, color = white) {
    const label = this.lesson.labels[this.labelIndex++];
    if (label) this.text(label, x, y, size, color);
  }
  constructor(private readonly lesson: Lesson) {
    this.text(lesson.heading, 450, 61, 46);
    this.line('M 312 81 Q 441 72 588 80', orange, 4);
    lesson.draw(this);
    this.length = this.strokes.reduce((total, stroke) => total + stroke.length, 0);
  }

  line(d: string, color = white, width = 5, animate = false) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    const length = path.getTotalLength();
    const shape = new Path2D(d);
    if (animate) this.flows.push(path);
    this.strokes.push({
      length,
      draw(ctx, progress) {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.setLineDash(progress < 1 ? [length * progress, length + 2] : []);
        ctx.stroke(shape);
        if (progress < 1) return path.getPointAtLength(length * progress);
        return undefined;
      },
    });
  }

  text(label: string, x: number, y: number, size = 36, color = white) {
    this.strokes.push({
      length: label.length * size * 0.9,
      draw(ctx, progress) {
        ctx.save();
        ctx.font = '600 ' + size + 'px "Caveat Variable", cursive';
        ctx.textAlign = 'center';
        const w = ctx.measureText(label).width + 20;
        ctx.beginPath();
        ctx.rect(x - w / 2, y - size, w * progress, size * 1.4);
        ctx.clip();
        ctx.fillStyle = color;
        ctx.fillText(label, x, y, y === 61 ? 850 : 2 * Math.min(x, 900 - x) - 12);
        ctx.restore();
        return { x: x + w * (progress - 0.5), y: y - size * 0.25 };
      },
    });
  }

  circle(x: number, y: number, r: number, color = white, width = 5) {
    this.line(
      `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`,
      color,
      width,
    );
  }

  box(x: number, y: number, w: number, h: number, color = white) {
    this.line(
      `M${x + 9} ${y}h${w - 18}q9 0 9 9v${h - 18}q0 9 -9 9h${18 - w}q-9 0 -9 -9v${18 - h}q0 -9 9 -9`,
      color,
    );
  }

  arrow(x: number, y: number, end: number) {
    this.line(`M${x} ${y}H${end}`, blue, 4, true);
    this.line(`M${end - 15} ${y - 12}l15 12 -15 12`, orange);
  }

  draw(ctx: CanvasRenderingContext2D, progress: number) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    let remaining = this.length * progress;
    for (const stroke of this.strokes) {
      const fraction = Math.min(1, remaining / stroke.length);
      const tip = stroke.draw(ctx, fraction);
      if (fraction < 1) return tip;
      remaining -= stroke.length;
    }
    return undefined;
  }

  animate(ctx: CanvasRenderingContext2D, time: number) {
    ctx.fillStyle = orange;
    this.flows.forEach((path, i) => {
      const progress = (time * 0.36 + i * 0.29) % 1;
      const { x, y } = path.getPointAtLength(progress * path.getTotalLength());
      ctx.beginPath();
      ctx.arc(x, y, 8, 0, 2 * Math.PI);
      ctx.fill();
    });
  }
}
