import { Component, computed, input, signal } from '@angular/core';
import { Icon } from '@shared/ui/icon/icon';
import type teachers from '@mock/teachers.json';
import { lessons } from '../living-board/lessons/lessons';
import { LivingBoard } from '../living-board/living-board';

type Teacher = (typeof teachers)[number];

@Component({
  selector: 'isi-teacher-list',
  imports: [Icon, LivingBoard],
  templateUrl: './teacher-list.html',
  styleUrl: './teacher-list.css',
})
export class TeacherList {
  readonly team = input.required<Teacher[]>();
  readonly selected = signal<Teacher | null>(null);
  readonly lessons = lessons;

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
