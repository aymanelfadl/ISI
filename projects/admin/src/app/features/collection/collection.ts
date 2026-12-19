import { DraftDialog } from '../../shared/changes';
import { SaveAction } from '../../shared/save-action';
import { Feedback } from '../../shared/feedback';
import { Component, inject, signal, computed, ElementRef, viewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { signMedia, uploadMedia } from '@shared/supabase/media';
import { mediaUsage } from './usage';
import { contentClient } from '../news/news-store';
import {
  additionalFields,
  reviewStatus,
  packHours,
  labels,
  fields,
  required,
  checks,
  relations,
  panels,
} from './schema';

type Row = Record<string, any>;
@Component({
  imports: [DraftDialog, SaveAction, FormsModule],
  templateUrl: './collection.html',
  styleUrl: './collection.css',
})
export class Collection {
  private readonly feedback = inject(Feedback);
  readonly connect = inject(contentClient);
  readonly route = inject(ActivatedRoute).snapshot;
  readonly section = this.route.data['section'];
  readonly tabs = panels[this.section.path];
  readonly table = signal(
    this.route.queryParamMap?.get('onglet') === 'employers' && this.tabs.includes('employers')
      ? 'employers'
      : this.tabs[0],
  );
  readonly labels = labels;
  readonly required = required;
  readonly checks = checks;
  readonly rows = signal<Row[]>([]);
  readonly query = signal('');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  readonly extended = signal(false);
  independent = false;
  original?: Row;
  readonly columns = computed(() => {
    const t = this.table();
    return t === 'assets'
      ? fields[t]
      : [...fields[t], ...(this.extended() ? (additionalFields[t] ?? []) : []), 'published'];
  });
  visible(k: string) {
    if (k === 'student_id') return !this.independent;
    if (k === 'byline_name' || k === 'byline_year') return this.independent;
    return true;
  }
  status(r: Row) {
    if (this.table() === 'testimonials')
      return reviewStatus(
        r === this.draft && this.independent ? { ...r, student_id: null } : r,
        this.options['student_id'] ?? [],
      );
    if (this.table() === 'employers' && r['published'] && r['home_position'] != null)
      return 'Publié · accueil ' + (r['home_position'] + 1);
    return r['published'] ? 'Publié' : 'Brouillon';
  }
  get changedAttribution() {
    return (
      this.table() === 'testimonials' &&
      this.original?.['id'] &&
      ['student_id', 'byline_name', 'byline_year'].some(
        (k) => (this.original?.[k] ?? null) !== (this.visible(k) ? (this.draft[k] ?? null) : null),
      )
    );
  }
  readonly filtered = computed(() =>
    this.rows().filter((row) =>
      this.title(row).toLowerCase().includes(this.query().trim().toLowerCase()),
    ),
  );
  options: Record<string, Row[]> = {};
  draft: Row = {};

  constructor() {
    void this.load();
  }
  title(row: Row) {
    return String(
      row['name'] ||
        row['email'] ||
        (row['byline_name'] ??
          this.options['student_id']?.find((s) => s['id'] === row['student_id'])?.['name'] ??
          '') +
          ' · ' +
          row['review'],
    );
  }
  async load(table = this.table()) {
    this.busy.set(true);
    this.error.set('');
    this.table.set(table);
    this.extended.set(false);
    this.rows.set([]);
    this.query.set('');
    try {
      const db = await this.connect();
      this.options = {};
      await Promise.all(
        this.columns()
          .filter((k) => relations[k])
          .map(async (k) => {
            const target = relations[k];
            const result = await db
              .from(target)
              .select(
                target === 'assets'
                  ? 'id,name,mime_type,students(id)'
                  : target === 'students'
                    ? 'id,name,published,promotion:promotions(start_year,published)'
                    : 'id,name',
              )
              .order('name');
            if (result.error) throw result.error;
            this.options[k] = (result.data as unknown as Row[]).filter(
              (r) =>
                target !== 'assets' ||
                (r['mime_type'].startsWith('image/') && !r['students']?.length),
            );
          }),
      );
      const order = fields[table].includes('name') ? 'name' : 'id';
      let request = db.from(table).select('*').order(order);
      if (table === 'assets')
        request =
          this.section.path === 'documents'
            ? request.eq('mime_type', 'application/pdf')
            : request.like('mime_type', 'image/%');
      const { data, error } = await request;
      if (error) throw error;
      if (additionalFields[table]) {
        this.extended.set(
          data.length
            ? additionalFields[table].every((k) => k in data[0])
            : !(await db.from(table).select(additionalFields[table].join(','), { head: true }))
                .error,
        );
      }
      if (table === 'assets') {
        const [url, usage] = await Promise.all([
          signMedia(db, data),
          mediaUsage(db).catch(() => () => ({
            visibility: 'Visibilité inconnue',
            usage: 'Usages indisponibles',
          })),
        ]);
        this.rows.set(data.map((r) => ({ ...r, url: url(r), ...usage(r.id) })));
      } else this.rows.set(data);
    } catch {
      this.error.set('Lecture impossible. Vérifiez la connexion et actualisez la rubrique.');
    } finally {
      this.busy.set(false);
    }
  }
  open(row: Row = {}) {
    this.error.set('');
    this.original = row;
    this.independent =
      this.table() === 'testimonials' && !!row['byline_name'] && !row['student_id'];
    this.draft = { ...row };
    if (this.table() === 'contact')
      for (const key of ['week', 'friday', 'weekend'])
        this.draft[key] = row['opening_hours']?.[key] ?? '';
    for (const key of checks) this.draft[key] ??= false;
    this.dialog().nativeElement.showModal();
  }
  async save() {
    const table = this.table();
    if (this.busy()) return;
    if (this.changedAttribution && this.draft['published']) {
      this.error.set('Enregistrez la nouvelle attribution en brouillon avant de publier.');
      return;
    }
    const values: Row = {};
    for (const k of this.columns()) {
      const v = this.visible(k) ? this.draft[k] : null;
      values[k] = typeof v === 'string' ? v.trim() || null : (v ?? null);
    }
    if (
      table === 'testimonials' &&
      values['featured'] &&
      values['published'] &&
      this.rows().some((r) => r['featured'] && r['published'] && r['id'] !== this.draft['id'])
    ) {
      this.error.set('Retirez d’abord la mise à la une de l’autre témoignage.');
      return;
    }
    if (table === 'contact') packHours(values, this.draft['opening_hours']);
    this.busy.set(true);
    try {
      const db = await this.connect();
      const id = this.draft['id'];
      const query = id ? db.from(table).update(values).eq('id', id) : db.from(table).insert(values);
      const { error } = await query.select('id').single();
      if (error) throw error;
      this.dialog().nativeElement.close();
      this.feedback.success();
      await this.load();
    } catch {
      this.error.set(
        'Enregistrement impossible. Vérifiez les champs, les doublons et la connexion, puis réessayez. Votre saisie est conservée.',
      );
    } finally {
      this.busy.set(false);
    }
  }
  async upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;
    this.busy.set(true);
    try {
      if ((file.type === 'application/pdf') !== (this.section.path === 'documents')) throw Error();
      await uploadMedia('library', file);
      this.feedback.success('Fichier importé.');
      await this.load();
    } catch {
      this.error.set(
        'Import impossible. Vérifiez le format et la taille (5 Mo par image, 10 Mo par PDF).',
      );
    } finally {
      this.busy.set(false);
    }
  }
}
