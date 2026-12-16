import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icon } from '@shared/ui/icon/icon';
import { Workspace } from '../../data/workspace';
import { Block, Course, ProgrammeStore, semesters, updateCourse } from './programme-store';

@Component({
  imports: [FormsModule, Icon],
  templateUrl: './programme.html',
  styleUrl: './programme.css',
})
export class Programme {
  readonly store = inject(ProgrammeStore);
  readonly semesters = semesters;
  readonly semester = signal(1);
  readonly blocks = computed(() =>
    this.store.blocks().filter((b) => b.semester === this.semester()),
  );
  private readonly workspace = inject(Workspace);
  readonly teachers = computed(() => this.workspace.content().enseignants);
  readonly icons = [
    ...new Set(this.store.blocks().flatMap((b) => b.modules.map((m) => m.icon))),
    'books',
  ];
  original?: Course;
  draft: Course = { name: '', prof: '', icon: 'books' };
  destination = '';
  assignment = '';
  teacherName(course: Course) {
    return (
      this.teachers().find((t) => t.teacherId !== undefined && t.teacherId === course.teacherId)
        ?.title || course.prof
    );
  }
  edit(dialog: HTMLDialogElement, block: Block, course?: Course) {
    this.original = course;
    this.destination = block.key;
    this.draft = course ? { ...course } : { name: '', prof: '', icon: 'books' };
    this.assignment = course?.teacherId
      ? String(course.teacherId)
      : course?.prof
        ? this.teachers().some((t) => !t.teacherId && t.title === course.prof)
          ? course.prof
          : 'other'
        : '';
    dialog.showModal();
  }
  save(dialog: HTMLDialogElement) {
    const block = this.store.blocks().find((b) => b.key === this.destination);
    if (!block || !this.draft.name.trim()) return;
    const teacher = this.teachers().find((t) => String(t.teacherId ?? t.title) === this.assignment);
    const prof = teacher?.title ?? (this.assignment === 'other' ? this.draft.prof.trim() : '');
    const course = {
      ...this.draft,
      name: this.draft.name.trim(),
      prof,
      teacherId: teacher?.teacherId,
    };
    this.store.save(updateCourse(this.store.blocks(), this.original, block.key, course));
    this.semester.set(block.semester);
    dialog.close();
  }
}
