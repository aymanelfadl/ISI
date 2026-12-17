import { Injectable, signal } from '@angular/core';
import { initial, type Entry } from './content';
import { sections } from '../navigation';

type Key = Exclude<keyof typeof initial, 'historique'>;

@Injectable({ providedIn: 'root' })
export class Workspace {
  readonly content = signal(initial);
  readonly editing = signal<{ key: Key; entry?: Entry } | null>(null);
  
  open(key: Key, entry?: Entry) {
    this.editing.set({ key, entry });
  }
  save(entry: Entry) {
    const selected = this.editing();
    if (!selected) return;
    const { key, entry: old } = selected;
    const change = {
      title: entry.title,
      detail: sections.find((s) => s.path === key)?.label ?? '',
      group: old ? 'Modification' : 'Création',
    };
    this.content.update((data) => ({
      ...data,
      [key]: old ? data[key].map((row) => (row === old ? entry : row)) : [entry, ...data[key]],
      historique: [change, ...data.historique],
    }));
    this.editing.set(null);
  }
}
