import { Component, input } from '@angular/core';
import { NgOptimizedImage } from '@angular/common';
@Component({
  selector: 'isi-feature-band',
  imports: [NgOptimizedImage],
  styleUrl: './feature-band.css',
  template: `<section>
    <div class="photo">
      <img
        [ngSrc]="image()"
        [attr.srcset]="srcset()"
        sizes="(max-width: 760px) 100vw, 46vw"
        [alt]="description()"
        fill
        priority
      />
    </div>
    <div class="copy"><ng-content /></div>
  </section>`,
})
export class FeatureBand {
  readonly image = input.required<string>();
  readonly srcset = input<string>();
  readonly description = input.required<string>();
}
