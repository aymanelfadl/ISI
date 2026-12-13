import { Component, input } from '@angular/core';

@Component({
  selector: 'isi-page-intro',
  styleUrl: './page-intro.css',
  template: `
    <header>
      <div class="wrap">
        <h1>{{ heading() }}</h1>
        <p>
          <svg
            aria-hidden="true"
            viewBox="0 0 64 46"
            fill="none"
            stroke="currentColor"
            stroke-width="2.4"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M61 9C37 1 12 11 10 42M21 31L10 42 3 28" />
          </svg>
          <ng-content />
        </p>
      </div>
    </header>
  `,
})
export class PageIntro {
  readonly heading = input.required<string>();
}
