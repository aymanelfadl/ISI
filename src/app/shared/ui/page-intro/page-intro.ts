import { Component, input } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';

@Component({
  selector: 'isi-page-intro',
  imports: [Icon],
  styleUrl: './page-intro.css',
  template: `<header>
    <div class="wrap">
      <div class="eyebrow"><isi-icon [name]="icon()" />Master ISI &nbsp; / &nbsp; FSAC</div>
      <h1>{{ heading() }}</h1>
      <p><ng-content /></p>
    </div>
  </header>`,
})
export class PageIntro {
  readonly heading = input.required<string>();
  readonly icon = input.required<string>();
}
