import { Component, input } from '@angular/core';

@Component({
  selector: 'isi-book-spine',
  templateUrl: './book-spine.html',
  styleUrl: './book-spine.css',
  host: { 'aria-hidden': 'true' },
})
export class BookSpine {
  readonly year = input.required<string>();
}
