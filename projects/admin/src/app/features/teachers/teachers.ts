import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icon } from '@shared/ui/icon/icon';
import { Workspace } from '../../data/workspace';
import { ProgrammeStore, semesters } from '../programme/programme-store';

@Component({
  imports: [Icon, FormsModule],
  templateUrl: './teachers.html',
  styleUrl: './teachers.css',
})
export class Teachers {
  readonly workspace = inject(Workspace);
  readonly store = inject(ProgrammeStore);
  readonly semesters = semesters;
  readonly semester = signal(1);
  readonly query = signal('');
  readonly role = signal('');
  readonly teachers = computed(() => this.workspace.content().enseignants);
  readonly roles = computed(() => [
    ...new Set(
      this.teachers()
        .map((t) => t.group)
        .filter(Boolean),
    ),
  ]);
  readonly groups = computed(() => {
    const semester = this.semester();
    const blocks = this.store.blocks().filter((b) => !semester || b.semester === semester);
    const sections = semester
      ? blocks
      : [{ key: 'all', label: '', modules: blocks.flatMap((b) => b.modules) }];
    const query = this.query().trim().toLowerCase();
    return sections.map((block) => {
      const rows = this.teachers()
        .map((teacher) => {
          const modules = block.modules.filter((m) =>
            teacher.teacherId !== undefined
              ? teacher.teacherId === m.teacherId
              : !m.teacherId && m.prof === teacher.title,
          );
          return { teacher, modules, initials: this.initials(teacher.title) };
        })
        .filter(
          ({ teacher, modules }) =>
            (!semester || modules.length > 0) &&
            (!this.role() || teacher.group === this.role()) &&
            [teacher.title, teacher.detail, ...modules.map((m) => m.name)]
              .join(' ')
              .toLowerCase()
              .includes(query),
        );
      return { key: block.key, label: block.label, rows };
    });
  });

  addTeacher() {
    this.semester.set(0);
    this.query.set('');
    this.role.set('');
    this.workspace.open('enseignants');
  }

  private initials(name: string): string {
    const words = name
      .replace(/^Pr[.]\s*/i, '')
      .trim()
      .split(/\s+/);
    return (
      words[0].charAt(0) + (words.length > 1 ? words[words.length - 1].charAt(0) : '')
    ).toUpperCase();
  }
}
