import { DraftDialog } from '../../shared/changes';
import { SaveAction } from '../../shared/save-action';
import { Component, Injectable, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RemoteStore } from '../../data/remote';
import type { SupabaseClient } from '@supabase/supabase-js';

import { Icon } from '@shared/ui/icon/icon';
import { admissionKeys } from '@shared/supabase/curriculum';

const questionIcons = ['calendar-check', 'certificate', 'globe', 'chalkboard-teacher', 'bank'];
const choices = {
  'calendar-check': 'Calendrier',
  certificate: 'Diplôme',
  globe: 'International',
  'chalkboard-teacher': 'Entretien',
  bank: 'Financement',
  'graduation-cap': 'Formation',
  translate: 'Langues',
  briefcase: 'Expérience',
  'clipboard-text': 'Dossier',
  'user-list': 'CV',
  'pen-nib': 'Rédaction',
  'identification-card': 'Identité',
  images: 'Photos',
  envelope: 'Courrier',
  'paper-plane-tilt': 'Envoi',
  'file-text': 'Document',
  'check-square-offset': 'Validation',
  student: 'Étudiant',
  'lightbulb-filament': 'Conseil',
};
interface Item {
  id?: string;
  published?: boolean;
  position?: number;
  label: string;
  icon: string;
  answer?: string;
}
interface Group {
  heading: string;
  items: Item[];
}

const sections = ['faq', ...admissionKeys];
@Injectable({ providedIn: 'root' })
export class AdmissionStore extends RemoteStore {
  readonly groups = signal<Group[]>(
    ['Questions et réponses', 'Conditions d’accès', 'Pièces à fournir', 'Sélection'].map(
      (heading) => ({ heading, items: [] }),
    ),
  );
  constructor() {
    super();
    void this.load();
  }
  async read(db: SupabaseClient) {
    const [faq, items] = await Promise.all(
      ['admission_faq', 'admission_items'].map((table) =>
        db.from(table).select('*').order('position').order('id'),
      ),
    );
    if (faq.error || items.error) throw faq.error ?? items.error;
    this.groups.update((groups) =>
      groups.map((g, i) => ({
        ...g,
        items: i
          ? items.data.filter((r) => r.section === sections[i])
          : faq.data.map((r, j) => ({ ...r, label: r.question, icon: r.icon || questionIcons[j] })),
      })),
    );
  }
  update(group: Group, index: number, item?: Item) {
    const section = sections[this.groups().indexOf(group)];
    const faq = section === 'faq';
    const id = group.items[index]?.id;
    return this.write(
      async (db) => {
        const table = db.from(faq ? 'admission_faq' : 'admission_items');
        const values = item
          ? {
              icon: item.icon,
              published: !!item.published,
              position:
                item.position ?? Math.max(-1, ...group.items.map((x) => x.position ?? 0)) + 1,
              ...(faq
                ? { question: item.label, answer: item.answer }
                : { label: item.label, section }),
            }
          : {};
        const { error } = await (
          !item
            ? table.delete().eq('id', id)
            : id
              ? table.update(values).eq('id', id)
              : table.insert(values)
        )
          .select('id')
          .single();
        if (error) throw error;
      },
      item ? 'Modifications enregistrées.' : 'Élément supprimé.',
    );
  }
}
@Component({
  imports: [DraftDialog, SaveAction, FormsModule, Icon],
  templateUrl: './admission.html',
  styleUrl: './admission.css',
})
export class Admission {
  readonly store = inject(AdmissionStore);
  readonly icons = Object.entries(choices);
  readonly faq = signal(true);
  readonly dossierCount = computed(() =>
    this.store
      .groups()
      .slice(1)
      .reduce((count, group) => count + group.items.length, 0),
  );
  group!: Group;
  index = 0;
  draft: Item = { label: '', icon: 'file-text' };
  editing = false;
  open(dialog: HTMLDialogElement, group: Group, index = group.items.length) {
    this.group = group;
    this.index = index;
    this.editing = index < group.items.length;
    this.draft = this.editing
      ? { ...group.items[index] }
      : { label: '', icon: this.faq() ? 'student' : 'file-text' };
    dialog.showModal();
  }
  async remove(confirm: HTMLDialogElement, editor: HTMLDialogElement) {
    confirm.close();
    if (await this.store.update(this.group, this.index)) editor.close();
  }
  async save(dialog: HTMLDialogElement) {
    const label = this.draft.label.trim();
    const answer = this.draft.answer?.trim();
    if (!label || (this.faq() && !answer)) return;
    if (!(await this.store.update(this.group, this.index, { ...this.draft, label, answer })))
      return;
    dialog.close();
  }
}
