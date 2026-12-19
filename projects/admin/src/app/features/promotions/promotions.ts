import { DraftDialog } from '../../shared/changes';
import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icon } from '@shared/ui/icon/icon';
import { PromotionStore } from './promotion-store';

import { Router, RouterLink } from '@angular/router';
@Component({
  imports: [DraftDialog, FormsModule, Icon, RouterLink],
  templateUrl: './promotions.html',
  styleUrl: './promotions.css',
})
export class Promotions {
  readonly store = inject(PromotionStore);

  constructor() {
    if (this.store.ready() && !this.store.busy()) void this.store.load();
  }
  private readonly router = inject(Router);
  readonly rows = computed(() =>
    this.store.groups().map((g) => ({
      group: g,
      year: g.year,
      slug: g.year.replace('–', '-'),
      count: g.students.length,
      quotes: g.students.filter((s) => s.quote).length,
    })),
  );
  toggle(group: import('./promotion-store').Promotion) {
    const people = group.students.filter((s) => s.published);
    const action = group.published ? 'Dépublier' : 'Publier';
    const impact =
      people.length +
      ' fiche(s) et ' +
      this.store.countReviews(people) +
      ' témoignage(s) associé(s)';
    if (
      confirm(
        action +
          ' la promotion ' +
          group.year +
          ' ? ' +
          impact +
          (group.published ? ' seront masqués.' : ' deviendront visibles.'),
      )
    )
      void this.store.toggle(group);
  }
  start = 0;
  error = '';
  newGroup(dialog: HTMLDialogElement) {
    this.start =
      Number(this.store.groups()[0]?.year.slice(0, 4) ?? new Date().getFullYear() - 1) + 1;
    this.error = '';
    dialog.showModal();
  }
  async create(dialog: HTMLDialogElement) {
    const year = this.start + '–' + (this.start + 2);
    if (this.store.groups().some((g) => g.year === year)) {
      this.error = 'Cette promotion existe déjà. Choisissez une autre année.';
      return;
    }
    if (!(await this.store.save({ year, students: [] }))) return;
    void this.router.navigate(['/promotions', year.replace('–', '-')]);
    dialog.close();
  }
}
