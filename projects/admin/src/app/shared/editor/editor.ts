import { Component, inject, viewChild, ElementRef, afterNextRender } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Icon } from '@shared/ui/icon/icon';
import { Workspace } from '../../data/workspace';
import { sections } from '../../navigation';
@Component({
  selector: 'admin-editor',
  imports: [ReactiveFormsModule, Icon],
  templateUrl: './editor.html',
  styleUrl: './editor.css',
})
export class Editor {
  readonly workspace = inject(Workspace);
  readonly selected = this.workspace.editing()!;
  readonly item = this.selected.entry;
  readonly section = sections.find((s) => s.path === this.selected.key)!;
  readonly form = inject(FormBuilder).nonNullable.group({
    title: [this.item?.title ?? '', [Validators.required, Validators.pattern(/\S/)]],
    group: this.item?.group ?? '',
    detail: this.item?.detail ?? '',
  });
  readonly modal = viewChild.required<ElementRef<HTMLDialogElement>>('modal');
  constructor() {
    afterNextRender(() => this.modal().nativeElement.showModal());
  }
  save() {
    if (this.form.invalid) return;
    const value = this.form.getRawValue();
    this.workspace.save({ ...this.item, ...value, title: value.title.trim(), draft: true });
  }
}
