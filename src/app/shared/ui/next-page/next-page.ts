import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';

@Component({
  selector: 'isi-next-page',
  imports: [Icon, RouterLink],
  styleUrl: './next-page.css',
  template: `<a [routerLink]="path()"
    ><div class="wrap">
      <div>
        <h2>{{ heading() }}</h2>
        <p><ng-content /></p>
      </div>
      <isi-icon name="arrow-right" /></div
  ></a>`,
})
export class NextPage {
  readonly heading = input.required<string>();
  readonly path = input.required<string>();
}
