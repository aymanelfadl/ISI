import { DraftDialog } from '../../shared/changes';
import { SaveAction } from '../../shared/save-action';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Icon } from '@shared/ui/icon/icon';

import { Block, Course, ProgrammeStore } from './programme-store';

@Component({
  imports: [DraftDialog, SaveAction, FormsModule, Icon, RouterLink],
  templateUrl: './programme.html',
  styleUrl: './programme.css',
})
export class Programme {
  readonly store = inject(ProgrammeStore);

  constructor() {
    if (this.store.ready() && !this.store.busy()) void this.store.load();
  }
  readonly semester = signal(1);
  readonly blocks = computed(() =>
    this.store.blocks().filter((b) => b.semester === this.semester()),
  );

  readonly teachers = this.store.teachers;
  readonly iconNames: Record<string, string> = {
    books: 'Livres',
    function: 'Fonction',
    'tree-structure': 'Arborescence',
    browser: 'Navigateur',
    brain: 'Cerveau',
    database: 'Base de données',
    'terminal-window': 'Terminal',
    translate: 'Traduction',
    'shield-check': 'Sécurité',
    'hard-drives': 'Disques durs',
    microscope: 'Microscope',
    'chart-bar': 'Histogramme',
    cpu: 'Processeur',
    globe: 'Globe',
    'lightbulb-filament': 'Ampoule',
    network: 'Réseau',
    cube: 'Cube',
    robot: 'Robot',
    'share-network': 'Partage',
    detective: 'Détective',
    cloud: 'Nuage',
    'film-strip': 'Film',
    graph: 'Graphe',
    briefcase: 'Mallette',
    'book-open-text': 'Livre ouvert',
  };
  get icons() {
    return [
      ...new Set(['books', ...this.store.blocks().flatMap((b) => b.modules.map((m) => m.icon))]),
    ];
  }
  original?: Course;
  draft: Course = { name: '', prof: '', icon: 'books' };
  destination = '';
  assignment = '';
  teacherName(course: Course) {
    return this.teachers().find((t) => t.teacherId === course.teacherId)?.title || course.prof;
  }
  edit(dialog: HTMLDialogElement, block: Block, course?: Course) {
    this.original = course;
    this.destination = block.key;
    this.draft = course ? { ...course } : { name: '', prof: '', icon: 'books' };
    this.assignment = course?.teacherId ?? (course?.prof ? 'other' : '');
    dialog.showModal();
  }
  async remove(confirm: HTMLDialogElement, editor: HTMLDialogElement) {
    confirm.close();
    if (await this.store.remove(this.original!)) editor.close();
  }
  async save(dialog: HTMLDialogElement) {
    const block = this.store.blocks().find((b) => b.key === this.destination);
    if (!block || !this.draft.name.trim()) return;
    const teacher = this.teachers().find((t) => t.teacherId === this.assignment);
    const prof = teacher?.title ?? (this.assignment === 'other' ? this.draft.prof.trim() : '');
    const course = {
      ...this.draft,
      name: this.draft.name.trim(),
      prof,
      teacherId: teacher?.teacherId,
    };
    if (!(await this.store.save(block, course))) return;
    this.semester.set(block.semester);
    dialog.close();
  }
}
