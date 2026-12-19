import { Component, computed, input, linkedSignal } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import type { TeachingAssignment as Teacher } from '../teaching-team';

import { LivingBoard } from '../living-board/living-board';

@Component({
  selector: 'isi-teacher-list',
  imports: [Icon, LivingBoard],
  templateUrl: './teacher-list.html',
  styleUrl: './teacher-list.css',
})
export class TeacherList {
  readonly team = input.required<Teacher[]>();
  readonly fragment = input<string | null>();
  readonly selected = linkedSignal(
    () => this.team().find((row) => row.lesson && row.matches(this.fragment())) ?? null,
  );

  // Move one board between the rows so its renderer and erase animation are preserved.
  readonly rows = computed(() => {
    const rows: (Teacher | 'board')[] = [...this.team()];
    const current = this.selected();
    if (current) rows.splice(rows.indexOf(current) + 1, 0, 'board');
    return rows;
  });

  toggle(person: Teacher, button: HTMLButtonElement) {
    const opening = this.selected() !== person;
    this.selected.set(opening ? person : null);
    if (opening)
      requestAnimationFrame(() => {
        const row = button.getBoundingClientRect();
        const panel = button.nextElementSibling;
        if (row.top < 0 || (panel && panel.getBoundingClientRect().bottom > innerHeight)) {
          button.scrollIntoView({ block: 'start' });
        }
      });
  }
}
