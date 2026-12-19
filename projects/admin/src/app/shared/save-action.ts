import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'button[adminSave]',
  host: {
    class: 'primary',
    '[class.publish]': 'publishing()',
    '[class.delete]': 'unpublishing()',
    '[attr.aria-busy]': 'saving()',
  },
  template: `{{
    saving()
      ? 'Enregistrement…'
      : publishing()
        ? 'Enregistrer et publier'
        : unpublishing()
          ? 'Enregistrer et dépublier'
          : 'Enregistrer'
  }}`,
})
export class SaveAction {
  readonly saving = input.required<boolean>();
  readonly published = input(false);
  readonly wasPublished = input(false);
  readonly publishing = computed(() => this.published() && !this.wasPublished());
  readonly unpublishing = computed(() => !this.published() && this.wasPublished());
}
