import { DraftDialog } from '../../shared/changes';
import { SaveAction } from '../../shared/save-action';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Icon } from '@shared/ui/icon/icon';
import { PromotionStore, Person } from './promotion-store';

import { RouterLink, ActivatedRoute } from '@angular/router';
const normalize = (s: string) => s.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
@Component({
  imports: [DraftDialog, SaveAction, FormsModule, Icon, RouterLink],
  templateUrl: './students.html',
  styleUrl: './promotions.css',
})
export class Students {
  readonly store = inject(PromotionStore);

  constructor() {
    if (this.store.ready() && !this.store.busy()) void this.store.load();
  }
  private readonly year = inject(ActivatedRoute).snapshot.paramMap.get('year')?.replace('-', '–');
  readonly current = computed(() => this.store.groups().find((g) => g.year === this.year));
  readonly query = signal('');
  readonly missing = signal(false);
  readonly students = computed(() => {
    const q = normalize(this.query());
    return (this.current()?.students ?? []).filter(
      (s) =>
        (!this.missing() || !s.quote) &&
        normalize([s.name, s.rosterName, s.quote].join(' ')).includes(q),
    );
  });

  wasPublished = false;
  person: Person = { id: '', name: '', quote: '' };
  readonly loading = signal(false);
  readonly photoError = signal('');
  upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5000000) {
      this.photoError.set('Choisissez une image JPG, PNG ou WebP de 5 Mo maximum.');
      return;
    }
    const person = this.person;
    this.photoError.set('');
    this.loading.set(true);
    const reader = new FileReader();
    reader.onload = async () => {
      const image = new Image();
      image.src = String(reader.result);
      try {
        await image.decode();
        person.photo = { src: image.src };
      } catch {
        if (this.person === person)
          this.photoError.set('Image illisible. Choisissez une autre photo.');
      } finally {
        if (this.person === person) this.loading.set(false);
      }
    };
    reader.onerror = () => {
      if (this.person === person) {
        this.photoError.set('Lecture impossible. Sélectionnez de nouveau la photo.');
        this.loading.set(false);
      }
    };
    reader.readAsDataURL(file);
  }
  error = '';
  open(dialog: HTMLDialogElement, student?: Person) {
    this.loading.set(false);
    this.photoError.set('');
    this.wasPublished = !!student?.published;
    this.person = student ? { ...student } : { id: '', name: '', quote: '' };
    this.error = '';
    dialog.showModal();
  }
  async save(dialog: HTMLDialogElement) {
    if (this.loading() || this.store.busy()) return;
    const name = this.person.name.trim();
    if (!name) {
      this.error = 'Indiquez le nom de l’étudiant.';
      return;
    }
    const group = this.current();
    if (!group) return;
    if (
      !(await this.store.save(group, {
        ...this.person,

        name,
        quote: this.person.quote.trim(),
      }))
    )
      return;
    this.query.set('');
    this.missing.set(false);
    dialog.close();
  }
}
