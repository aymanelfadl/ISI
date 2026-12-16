import { Component, inject, signal, computed } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { Section } from '../../navigation';
import { Workspace } from '../../data/workspace';
import { Entries } from '../../shared/entries/entries';
@Component({
  imports: [Icon, Entries],
  templateUrl: './collection.html',
  styleUrl: './collection.css',
})
export class Collection {
  readonly section: Exclude<
    Section,
    { path: 'actualites' | 'promotions' | 'programme' | 'admission' }
  > = inject(ActivatedRoute).snapshot.data['section'];
  readonly workspace = inject(Workspace);
  readonly query = signal('');
  readonly filter = signal('');
  readonly entries = computed(() => this.workspace.content()[this.section.path]);
  readonly groups = computed(() => [
    ...new Set(
      this.entries()
        .map((e) => e.group)
        .filter(Boolean),
    ),
  ]);
  readonly results = computed(() =>
    this.entries().filter(
      (e) =>
        (!this.filter() || this.filter() === e.group) &&
        [e.title, e.group, e.detail]
          .join(' ')
          .toLowerCase()
          .includes(this.query().trim().toLowerCase()),
    ),
  );
}
