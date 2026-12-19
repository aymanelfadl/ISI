import type { Scientist } from '../content/scientists';
import { diagrams } from './diagrams';
import { type Pen, ink, orange, stroke, texture } from './drawing';

// The photograph is a still print. Only the quote on the opposite page is redrawn.
function drawPortrait(pen: Pen, photo: HTMLImageElement) {
  pen.save();
  pen.translate(390, 355);
  pen.rotate(0.045);

  // Paper mount and a soft shadow beneath the lower edge.
  pen.fillStyle = '#fffdf4';
  pen.shadowColor = '#47311450';
  pen.shadowBlur = 14;
  pen.shadowOffsetY = 9;
  pen.fillRect(-226, -278, 452, 565);
  pen.shadowColor = 'transparent';

  const width = Math.min(photo.width, photo.height * 0.8);
  const height = width * 1.25;
  pen.drawImage(
    photo,
    (photo.width - width) / 2,
    (photo.height - height) / 2,
    width,
    height,
    -208,
    -260,
    416,
    520,
  );
  // Preserve the light and shade of each source while matching the warm paper.
  pen.globalCompositeOperation = 'color';
  pen.fillStyle = '#91897d';
  pen.fillRect(-208, -260, 416, 520);
  pen.globalCompositeOperation = 'source-over';
  const fade = pen.createRadialGradient(0, 0, 155, 0, 0, 335);
  fade.addColorStop(0, '#fff4db00');
  fade.addColorStop(1, '#fff4db70');
  pen.fillStyle = fade;
  pen.fillRect(-208, -260, 416, 520);

  pen.translate(0, -276);
  pen.rotate(-0.08);
  pen.fillStyle = '#e2b96f99';
  pen.fillRect(-90, -21, 180, 42);
  pen.restore();
}

function drawCaption(pen: Pen, author: Scientist) {
  pen.fillStyle = ink;
  pen.font = 'bold 72px Georgia, serif';
  pen.fillText(author.name, 390, 745, 688);
  pen.font = '600 38px "Plus Jakarta Sans Variable", sans-serif';

  const width = Math.min(526, pen.measureText(author.caption).width);
  pen.fillText(author.caption, 390, 821, width);
  const gap = width / 2 + 22;
  stroke(pen, `M64 808H${390 - gap} M${390 + gap} 808H716`, orange, 4);
  pen.direction = author.language === 'ar' ? 'rtl' : 'ltr';
  pen.font =
    author.language === 'ar' ? '54px "Aref Ruqaa", serif' : '600 54px "Caveat Variable", cursive';
  pen.fillText(author.contribution, 390, 913, 665);
}

export function createPortraitPage(plate: Pen, author: Scientist, redraw: () => void) {
  drawCaption(plate, author);
  const map = texture(plate);

  // Let the cover arrive immediately, even while the photographs are loading.
  const photo = new Image();
  function refresh() {
    map.needsUpdate = true;
    redraw();
  }
  photo.onload = () => {
    drawPortrait(plate, photo);
    refresh();
  };
  photo.onerror = () => {
    plate.save();
    plate.translate(90, 110);
    diagrams[author.diagram](plate);
    plate.restore();
    refresh();
  };
  photo.crossOrigin = 'anonymous';
  photo.src = author.portrait;

  return {
    map,
    dispose() {
      photo.onload = photo.onerror = null;
      map.dispose();
    },
  };
}
