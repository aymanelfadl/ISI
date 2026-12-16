import { Component, input, inject } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import { Workspace } from '../../data/workspace';
import { Entry } from '../../data/content';
import { Section } from '../../navigation';
@Component({
  selector: 'admin-entries',
  imports: [Icon],
  templateUrl: './entries.html',
  styleUrl: './entries.css',
})
export class Entries {
  readonly section =
    input.required<
      Exclude<Section, { path: 'actualites' | 'promotions' | 'programme' | 'admission' }>
    >();
  readonly entries = input.required<Entry[]>();
  readonly editable = input(true);
  readonly workspace = inject(Workspace);
}
