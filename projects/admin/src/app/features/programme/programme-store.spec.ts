import { TestBed } from '@angular/core/testing';
import { it, expect, vi } from 'vitest';
import { contentClient } from '../news/news-store';
import { ProgrammeStore } from './programme-store';

function setup() {
  const teacher = { id: 'uuid', name: 'Enseignant', published: true };
  const course = {
    id: 'one',
    name: 'Module',
    teacher_id: 'uuid',
    semester_id: 1,
    position: 7,
    published: true,
  };
  const tables: Record<string, unknown[]> = {
    teachers: [teacher],
    modules: [course],
    semesters: [
      { id: 1, name: 'Premier' },
      { id: 3, name: 'Troisième' },
    ],
    tracks: [{ code: 'test', name: 'Parcours distant' }],
  };
  const update = vi.fn((fields: object) => ({
    eq: (key: string, value: string) => ({
      select: () => ({
        single: () => {
          expect([key, value]).toEqual(['id', course.id]);
          Object.assign(course, fields);
          return { error: null };
        },
      }),
    }),
  }));
  const db = {
    from: (name: string) => ({
      update,
      select() {
        return this;
      },
      order() {
        return this;
      },
      returns() {
        return this;
      },
      data: tables[name],
    }),
  };
  TestBed.configureTestingModule({
    providers: [{ provide: contentClient, useValue: async () => db }],
  });
  return { store: TestBed.inject(ProgrammeStore), update, tables };
}

it('loads the teacher and track from Supabase, then reloads after a move', async () => {
  const { store, update } = setup();
  expect(store.teachers()).toEqual([]);
  await vi.waitFor(() => expect(store.ready()).toBe(true));
  expect(store.teachers()[0].teacherId).toBe('uuid');
  expect(store.semesters()[0].name).toBe('Premier');
  const destination = store.blocks().find((b) => b.key === 'test')!;
  expect(destination.label).toBe('Parcours distant');
  expect(await store.save(destination, store.blocks()[0].modules[0])).toBe(true);
  expect(update).toHaveBeenCalledWith(
    expect.objectContaining({ teacher_id: 'uuid', track_code: 'test', semester_id: 3 }),
  );
  expect(store.blocks()[0].modules).toEqual([]);
  expect(store.blocks().find((b) => b.key === 'test')?.modules[0].name).toBe('Module');
  expect(store.count()).toBe(1);
});
it('retains position on edit and clears teachers and modules after an empty read', async () => {
  const { store, update, tables } = setup();
  await vi.waitFor(() => expect(store.ready()).toBe(true));
  const first = store.blocks()[0];
  await store.save(first, { ...first.modules[0], name: 'Renommé' });
  expect(update).toHaveBeenCalledWith(expect.objectContaining({ position: 7, name: 'Renommé' }));
  tables['teachers'] = [];
  tables['modules'] = [];
  await store.load();
  expect(store.teachers()).toEqual([]);
  expect(store.count()).toBe(0);
});
