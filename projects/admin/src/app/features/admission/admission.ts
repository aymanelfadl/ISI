import { Component, Injectable, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { get, set } from 'idb-keyval';
import { Icon } from '@shared/ui/icon/icon';
import admission from '@mock/admission.json';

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
  label: string;
  icon: string;
  answer?: string;
}
interface Group {
  heading: string;
  items: Item[];
}
const key = 'isi-admin-admission-v1';

@Injectable({ providedIn: 'root' })
export class AdmissionStore {
  readonly ready = signal(false);
  readonly warning = signal('');
  readonly groups = signal<Group[]>([
    {
      heading: 'Questions et réponses',
      items: admission.faq.map((f, i) => ({
        label: f.q,
        answer: f.a,
        icon: questionIcons[i] ?? 'student',
      })),
    },
    ...admission.sections.map((s) => ({
      ...s,
      heading: s.heading === 'Dossier' ? 'Pièces à fournir' : s.heading,
    })),
  ]);
  constructor() {
    get<Group[]>(key)
      .then((data) => {
        if (!data) return;
        data[0].items.forEach((item, i) => {
          if (item.icon === 'chat') item.icon = questionIcons[i] ?? 'student';
        });
        this.groups.set(data);
      })
      .catch(() => this.warn())
      .finally(() => this.ready.set(true));
  }
  private warn() {
    this.warning.set('Stockage local indisponible. Les modifications restent en mémoire.');
  }
  update(group: Group, index: number, item?: Item) {
    const items = [...group.items];
    if (item) items[index] = item;
    else items.splice(index, 1);
    this.groups.update((groups) => groups.map((g) => (g === group ? { ...g, items } : g)));
    void set(key, this.groups())
      .then(() => this.warning.set(''))
      .catch(() => this.warn());
  }
}

@Component({
  imports: [FormsModule, Icon],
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
  save(dialog: HTMLDialogElement) {
    const label = this.draft.label.trim();
    const answer = this.draft.answer?.trim();
    if (!label || (this.faq() && !answer)) return;
    this.store.update(this.group, this.index, { ...this.draft, label, answer });
    dialog.close();
  }
}
