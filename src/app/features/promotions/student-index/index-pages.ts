import { computed, signal, type Signal } from '@angular/core';
import { findStudents, type Album } from '../data/album';

// Both halves of an open index share one search and a position separate from the album.
export class IndexPages {
  readonly pageSize = 8;
  readonly current = signal(0);
  readonly query = signal('');
  readonly matches = computed(() => findStudents(this.album, this.query()));
  readonly count = computed(() => Math.max(1, Math.ceil(this.matches().length / this.pageSize)));

  constructor(
    readonly album: Album,
    readonly mobile: Signal<boolean>,
  ) {}

  search(value: string) {
    this.query.set(value.trim());
    this.current.set(0);
  }

  entries(page: number) {
    const start = page * this.pageSize;
    return this.matches().slice(start, start + this.pageSize);
  }
}
