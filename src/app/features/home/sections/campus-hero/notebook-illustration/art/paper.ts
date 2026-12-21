import type { Scientist } from '../content/scientists';
import { createPortraitPage } from './portrait';
import { ink, orange, star, stroke, surface, texture } from './drawing';

function paper(left: boolean) {
  const pen = surface();
  const light = pen.createLinearGradient(left ? 800 : 0, 0, left ? 0 : 800, 0);
  light.addColorStop(0, '#a39178');
  light.addColorStop(0.038, '#ddcfb6');
  light.addColorStop(0.14, '#fffdf3');
  light.addColorStop(0.52, '#fff9e9');
  light.addColorStop(0.98, '#f9f1dd');
  light.addColorStop(1, '#eee0c6');
  pen.fillStyle = light;
  pen.fillRect(0, 0, 800, 1000);
  pen.strokeStyle = '#477aae32';
  pen.lineWidth = 1.3;
  pen.beginPath();
  for (let i = 0; i < 1000; i += 32) {
    pen.moveTo(i, 0);
    pen.lineTo(i, 1000);
    pen.moveTo(0, i);
    pen.lineTo(800, i);
  }
  pen.stroke();
  return pen;
}

function quotePaper() {
  const page = paper(false);
  page.font = 'bold 200px Georgia, serif';
  page.fillStyle = orange;
  page.fillText('“', 414, 283);
  star(page, 690, 119, 25, ink);
  star(page, 647, 159, 13);
  return page.canvas;
}

function createSpread(
  author: Scientist,
  index: number,
  background: HTMLCanvasElement,
  redraw: () => void,
) {
  const left = createPortraitPage(paper(true), author, redraw);
  const pen = surface();
  const right = texture(pen);
  const arabic = author.language === 'ar';
  const direction = arabic ? -1 : 1;
  const size = Math.min(82, 380 / author.lines.length);
  const font = arabic
    ? `${Math.min(70, size)}px "Aref Ruqaa", serif`
    : `600 ${size}px "Caveat Variable", cursive`;
  pen.font = font;
  const step = size * 1.3;
  const first = 522 - ((author.lines.length - 1) * step) / 2;
  const lines = author.lines.map((text, i) => ({
    text,
    width: Math.min(668, pen.measureText(text).width),
    y: first + i * step,
  }));
  const last = lines[lines.length - 1];
  const underline = Math.min(360, last.width * 0.82);

  function write(progress: number) {
    pen.drawImage(background, 0, 0);
    pen.fillStyle = ink;
    pen.font = '30px Georgia, serif';
    pen.fillText(String(index + 1).padStart(2, '0'), 716, 922);
    pen.font = 'italic 30px Georgia, serif';
    pen.fillText(author.credit, 394, 917, 548);
    pen.direction = arabic ? 'rtl' : 'ltr';
    pen.font = font;
    const cursor = progress * (lines.length + 0.45);
    for (let i = 0; i < lines.length && i < cursor; i++) {
      const { text, width, y } = lines[i];
      const partial = cursor < i + 1;
      if (partial) {
        pen.save();
        pen.beginPath();
        pen.rect(
          414 - direction * (width / 2 + 14),
          0,
          direction * (width + 28) * (cursor - i),
          1000,
        );
        pen.clip();
      }
      pen.fillText(text, 414, y, width);
      if (partial) pen.restore();
    }
    pen.direction = 'ltr';
    if (cursor > lines.length) {
      pen.save();
      pen.translate(414 + direction * (last.width / 2 - underline - 12), last.y + 48);
      pen.scale((direction * underline) / 360, 1);
      pen.beginPath();
      pen.rect(-5, -30, (370 * (cursor - lines.length)) / 0.45, 60);
      pen.clip();
      stroke(pen, 'M0 0q150 -21 359 -9 q-150 2 -220 22', orange, 7);
      pen.restore();
    }
    if (progress === 1) {
      pen.font = arabic ? '54px "Aref Ruqaa", serif' : '600 52px "Caveat Variable", cursive';
      pen.fillText(arabic ? author.signature : '— ' + author.signature, 414, 844, 610);
    }
    right.needsUpdate = true;
  }

  write(1);
  return {
    left: left.map,
    right,
    write,
    dispose() {
      left.dispose();
      right.dispose();
    },
  };
}

export function createSpreads(redraw: () => void, scientists: Scientist[]) {
  // Reuse one sheet of blank graph paper for all handwriting frames.
  const background = quotePaper();
  const pages: ReturnType<typeof createSpread>[] = [];
  return {
    get(index: number) {
      return (pages[index] ??= createSpread(scientists[index], index, background, redraw));
    },
    dispose() {
      pages.forEach((page) => page.dispose());
    },
  };
}
