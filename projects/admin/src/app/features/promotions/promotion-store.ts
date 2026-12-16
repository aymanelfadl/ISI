import { inject, Injectable, signal } from '@angular/core';
import { get, set } from 'idb-keyval';
import { albums } from '../../../../../../src/app/features/promotions/data/album';
import { Workspace } from '../../data/workspace';

export interface Person {
  id: string;
  name: string;
  quote: string;
  rosterName?: string;
  photo?: { src: string; position?: string } | null;
}
export interface Promotion {
  year: string;
  students: Person[];
}
const key = 'isi-admin-promotions-v1';
const initial: Promotion[] = albums
  .map(({ year, index }) => ({
    year,
    students: index.map(({ rosterName, name, quote, photo }) => ({
      id: rosterName,
      photo,
      rosterName,
      name,
      quote: quote ?? '',
    })),
  }))
  .reverse();

@Injectable({ providedIn: 'root' })
export class PromotionStore {
  private readonly workspace = inject(Workspace);
  readonly groups = signal(initial);
  readonly ready = signal(false);
  readonly warning = signal('');
  constructor() {
    get<Promotion[]>(key)
      .then((data) => {
        if (!data) return;
        // Earlier local rosters have no photo field. A null photo was removed intentionally.
        for (const group of data) {
          const original = initial.find((g) => g.year === group.year);
          for (const student of group.students) {
            if (student.photo === undefined)
              student.photo = original?.students.find((s) => s.id === student.id)?.photo;
          }
        }
        this.groups.set(data);
      })
      .catch(() => this.storageWarning())
      .finally(() => this.ready.set(true));
  }
  private storageWarning() {
    this.warning.set('Stockage local indisponible. Les modifications restent en mémoire.');
  }
  save(group: Promotion, person?: Person) {
    const editing = person && group.students.some((s) => s.id === person.id);
    const updated = person
      ? { ...group, students: [person, ...group.students.filter((s) => s.id !== person.id)] }
      : group;
    this.groups.update((groups) =>
      [updated, ...groups.filter((g) => g.year !== group.year)].sort((a, b) =>
        b.year.localeCompare(a.year),
      ),
    );
    const change = {
      title: person?.name ?? 'Promotion ' + group.year,
      detail: 'Promotions · ' + group.year,
      group: editing ? 'Modification' : 'Création',
    };
    this.workspace.content.update((data) => ({
      ...data,
      historique: [change, ...data.historique],
    }));
    void set(key, this.groups())
      .then(() => this.warning.set(''))
      .catch(() => this.storageWarning());
  }
}
