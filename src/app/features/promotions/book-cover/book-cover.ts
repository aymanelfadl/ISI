import { PUBLIC_CONTENT } from '@shared/supabase/published';
import { inject, Component, input } from '@angular/core';
import type { Album } from '../data/album';

@Component({
  selector: 'isi-book-cover',
  templateUrl: './book-cover.html',
  styleUrl: './book-cover.css',
  host: { 'aria-hidden': 'true' },
})
export class BookCover {
  readonly site = inject(PUBLIC_CONTENT);

  readonly album = input.required<Album>();
  readonly angles = [0, 45, 90, 135, 180, 225, 270, 315];
}
