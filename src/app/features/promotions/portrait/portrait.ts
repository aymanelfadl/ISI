import { Component, computed, input } from '@angular/core';
import type { Student } from '../data/album';

const palettes = [
  ['#538abc', '#dcebf6'],
  ['#d88351', '#f9e5ca'],
  ['#359384', '#d8eee6'],
  ['#ae7592', '#f4e1e6'],
  ['#9175b4', '#ece5f4'],
  ['#d4a039', '#f9ecc6'],
  ['#417c95', '#d3ebed'],
];

// Use the roster name so that reordering the album never changes a portrait.
function design(name: string) {
  let seed = 0;
  for (const letter of name) seed = (Math.imul(seed, 31) + letter.charCodeAt(0)) >>> 0;
  const [paint, paper] = palettes[seed % palettes.length];
  return {
    paint,
    paper,
    antenna: (seed >> 4) & 3,
    eyes: (seed >> 6) & 3,
    radius: 12 + ((seed >> 8) & 3) * 6,
    tilt: ((seed >> 10) & 15) - 7,
    collar: (seed >> 14) & 1,
  };
}

@Component({
  selector: 'isi-portrait',
  templateUrl: './portrait.html',
  styles: `
    :host,
    img,
    svg {
      display: block;
      width: 100%;
      aspect-ratio: 1;
      border-radius: 50%;
    }
    img {
      object-fit: cover;
    }
  `,
  host: { 'aria-hidden': 'true' },
})
export class Portrait {
  readonly student = input.required<Student>();
  readonly avatar = computed(() => design(this.student().rosterName));
}
