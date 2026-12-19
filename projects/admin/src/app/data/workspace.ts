import { Injectable, signal } from '@angular/core';

export interface Teacher {
  teacherId: string;
  academic: string;
  shortName?: string;
  coordinator: boolean;
  title: string;
  detail: string;
  group: string;
  draft: boolean;
}

@Injectable({ providedIn: 'root' })
export class Workspace {
  readonly editing = signal<{ entry?: Teacher } | null>(null);
  open(entry?: Teacher) {
    this.editing.set({ entry });
  }
}
