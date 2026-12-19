import { DraftDialog } from '../changes';
import { SaveAction } from '../save-action';
import { Component, inject, viewChild, ElementRef, afterNextRender } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Icon } from '@shared/ui/icon/icon';
import { Workspace } from '../../data/workspace';
import { ProgrammeStore } from '../../features/programme/programme-store';

@Component({
  selector: 'admin-editor',
  imports: [DraftDialog, SaveAction, ReactiveFormsModule, Icon],
  templateUrl: './editor.html',
  styleUrl: './editor.css',
})
export class Editor {
  readonly store = inject(ProgrammeStore);
  readonly workspace = inject(Workspace);
  readonly selected = this.workspace.editing()!;
  readonly item = this.selected.entry;

  readonly form = inject(FormBuilder).nonNullable.group({
    title: [this.item?.title ?? '', [Validators.required, Validators.pattern(/\S/)]],
    group: [this.item?.group ?? '', Validators.required],
    academic: this.item?.academic ?? '',
    shortName: this.item?.shortName ?? '',
    coordinator: this.item?.coordinator ?? false,
    published: this.item ? !this.item.draft : false,
    detail: this.item?.detail ?? '',
  });
  readonly modal = viewChild.required<ElementRef<HTMLDialogElement>>('modal');
  constructor() {
    afterNextRender(() => this.modal().nativeElement.showModal());
  }
  get current() {
    return this.store.teachers().find((t) => t.coordinator && !t.draft);
  }
  get replacing() {
    return (
      this.form.controls.published.value &&
      this.form.controls.coordinator.value &&
      (!this.item || this.item.teacherId !== this.current?.teacherId)
    );
  }
  async save() {
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    const transfer = this.replacing;
    const prior = this.current?.teacherId ?? null;
    if (
      this.store.extended() &&
      transfer &&
      !confirm(
        'Confirmer la nomination de ' +
          value.title +
          ' ? Le message de l’accueil passera en brouillon pour validation.',
      )
    )
      return;
    if (
      await this.store.write(async (db) => {
        const row = {
          name: value.title.trim(),
          ...(this.store.extended() ? { short_name: value.shortName.trim() || null } : {}),
          role: value.group.trim(),
          speciality: value.detail,
          academic_title: value.academic,
          coordinator: value.coordinator,
          published: value.published,
        };
        if (this.store.extended() && transfer) {
          const { error } = await db.rpc('save_coordinator', {
            profile: { ...row, id: this.item?.teacherId ?? null },
            previous_id: prior,
          });
          if (error) throw error;
          return;
        }
        const table = db.from('teachers');
        const { error } = await (
          this.item ? table.update(row).eq('id', this.item.teacherId) : table.insert(row)
        )
          .select('id')
          .single();
        if (error) throw error;
      })
    )
      this.workspace.editing.set(null);
  }
}
