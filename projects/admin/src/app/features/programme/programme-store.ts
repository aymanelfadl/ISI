import { computed, Injectable, signal } from '@angular/core';
import { get, set } from 'idb-keyval';
import programme from '@mock/programme.json';

export interface Course {
  name: string;
  prof: string;
  teacherId?: number;
  icon: string;
}
export interface Block {
  key: string;
  semester: number;
  label: string;
  modules: Course[];
}
const { s1, s2, s3, s4 } = programme.semesterModules;
export const semesters = [s1, s2, s3, s4];
export const curriculum: Block[] = [
  { key: 's1', semester: 1, label: 'Tronc commun', modules: s1.modules },
  { key: 's2', semester: 2, label: 'Tronc commun', modules: s2.modules },
  { key: 'common', semester: 3, label: 'Modules communs', modules: s3.commonModules },
  ...s3.options.map((o) => ({ key: o.key, semester: 3, label: o.shortName, modules: o.modules })),
  { key: 's4', semester: 4, label: 'Stage et mémoire', modules: s4.modules },
];
export function updateCourse(
  blocks: Block[],
  original: Course | undefined,
  destination: string,
  course: Course,
) {
  return blocks.map((b) => {
    if (b.key !== destination) return { ...b, modules: b.modules.filter((m) => m !== original) };
    const index = b.modules.findIndex((m) => m === original);
    const modules = [...b.modules];
    modules[index < 0 ? modules.length : index] = course;
    return { ...b, modules };
  });
}
const key = 'isi-admin-programme-v1';
@Injectable({ providedIn: 'root' })
export class ProgrammeStore {
  readonly blocks = signal(curriculum);
  readonly ready = signal(false);
  readonly warning = signal('');
  readonly count = computed(() => this.blocks().reduce((n, b) => n + b.modules.length, 0));
  constructor() {
    get<Block[]>(key)
      .then((data) => {
        if (data) this.blocks.set(data);
      })
      .catch(() => this.warn())
      .finally(() => this.ready.set(true));
  }
  private warn() {
    this.warning.set('Stockage local indisponible. Les modifications restent en mémoire.');
  }
  save(blocks: Block[]) {
    this.blocks.set(blocks);
    void set(key, blocks)
      .then(() => this.warning.set(''))
      .catch(() => this.warn());
  }
  remove(course: Course) {
    this.save(this.blocks().map((b) => ({ ...b, modules: b.modules.filter((m) => m !== course) })));
  }
}
