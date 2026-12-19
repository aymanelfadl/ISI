import { computed, Injectable, signal } from '@angular/core';
import { RemoteStore } from '../../data/remote';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Teacher } from '../../data/workspace';
import { readSemesters, readTracks, type Semester } from '@shared/supabase/curriculum';

export interface Course {
  name: string;
  prof: string;
  teacherId?: string;
  id?: string;
  published?: boolean;
  position?: number;
  icon: string;
}
export interface Block {
  key: string;
  semester: number;
  label: string;
  modules: Course[];
}
@Injectable({ providedIn: 'root' })
export class ProgrammeStore extends RemoteStore {
  readonly extended = signal(false);
  readonly teachers = signal<Teacher[]>([]);
  readonly semesters = signal<Semester[]>([]);
  readonly blocks = signal<Block[]>([]);
  readonly count = computed(() => this.blocks().reduce((n, b) => n + b.modules.length, 0));
  constructor() {
    super();
    void this.load();
  }
  async read(db: SupabaseClient) {
    const [teachers, modules, semesters, tracks] = await Promise.all([
      db.from('teachers').select('*').order('name'),
      db.from('modules').select('*').order('position').order('id'),
      readSemesters(db),
      readTracks(db),
    ]);
    if (teachers.error || modules.error) throw teachers.error ?? modules.error;
    this.extended.set(
      teachers.data.length
        ? 'short_name' in teachers.data[0]
        : !(await db.from('teachers').select('short_name', { head: true })).error,
    );
    this.semesters.set(semesters);
    this.teachers.set(
      teachers.data.map((t) => ({
        teacherId: t.id,
        title: t.name,
        group: t.role,
        detail: t.speciality ?? '',
        shortName: t.short_name ?? '',
        academic: t.academic_title ?? '',
        coordinator: t.coordinator,
        draft: !t.published,
      })),
    );
    const curriculum = semesters.flatMap(({ id }) =>
      id === 3
        ? [
            { key: 'common', semester: id, label: 'Modules communs' },
            ...tracks.map((t) => ({ key: t.code, semester: id, label: t.name })),
          ]
        : [{ key: 's' + id, semester: id, label: id === 4 ? 'Stage et mémoire' : 'Tronc commun' }],
    );
    this.blocks.set(
      curriculum.map((b) => ({
        ...b,
        modules: modules.data
          .filter((m) => m.semester_id === b.semester && (m.track_code ?? null) === this.track(b))
          .map((m) => ({
            id: m.id,
            name: m.name,
            teacherId: m.teacher_id ?? undefined,
            prof: m.external_instructor ?? '',
            icon: m.icon,
            published: m.published,
            position: m.position,
          })),
      })),
    );
  }
  private track(b: Pick<Block, 'semester' | 'key'>) {
    return b.semester === 3 && b.key !== 'common' ? b.key : null;
  }
  save(block: Block, course: Course) {
    return this.write(async (db) => {
      const values = {
        name: course.name,
        teacher_id: course.teacherId ?? null,
        external_instructor: course.teacherId ? null : course.prof || null,
        semester_id: block.semester,
        track_code: this.track(block),
        icon: course.icon,
        published: !!course.published,
        position: block.modules.some((m) => m.id === course.id)
          ? course.position
          : Math.max(-1, ...block.modules.map((m) => m.position ?? 0)) + 1,
      };
      const table = db.from('modules');
      const { error } = await (
        course.id ? table.update(values).eq('id', course.id) : table.insert(values)
      )
        .select('id')
        .single();
      if (error) throw error;
    });
  }
  remove(course: Course) {
    return this.write(async (db) => {
      const { error } = await db.from('modules').delete().eq('id', course.id).select('id').single();
      if (error) throw error;
    }, 'Module supprimé.');
  }
}
