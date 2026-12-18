import { Component, inject, signal, computed, ElementRef, viewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { signMedia, uploadMedia } from '@shared/supabase/media';
import { contentClient } from '../news/news-store';
import { packHours, labels, fields, required, checks, relations, panels } from './schema';

type Row = Record<string, any>;
@Component({
  imports: [FormsModule],
  templateUrl: './collection.html',
  styleUrl: './collection.css',
})
export class Collection {
  readonly connect = inject(contentClient);
  readonly route = inject(ActivatedRoute).snapshot;
  readonly section = this.route.data['section'];
  readonly tabs = panels[this.section.path];
  readonly table = signal(this.tabs[0]);
  readonly labels = labels;
  readonly required = required;
  readonly checks = checks;
  readonly rows = signal<Row[]>([]);
  readonly query = signal('');
  readonly busy = signal(false);
  readonly error = signal('');
  readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  readonly columns = computed(() =>
    this.table() === 'assets' ? fields['assets'] : [...fields[this.table()], 'published'],
  );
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
        (this.options['student_id']?.find((s) => s['id'] === row['student_id'])?.['name'] ?? '') +
          ' · ' +
          row['review'],
    );
  }
  async load(table = this.table()) {
    this.busy.set(true);
    this.error.set('');
    this.table.set(table);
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
              .select(target === 'assets' ? 'id,name,mime_type' : 'id,name')
              .order('name');
            if (result.error) throw result.error;
            this.options[k] = (result.data as unknown as Row[]).filter(
              (r) => target !== 'assets' || r['mime_type'].startsWith('image/'),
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
      if (table === 'assets') {
        const url = await signMedia(db, data);
        this.rows.set(data.map((r) => ({ ...r, url: url(r) })));
      } else this.rows.set(data);
    } catch {
      this.error.set('Lecture impossible. Vérifiez la connexion et actualisez la rubrique.');
    } finally {
      this.busy.set(false);
    }
  }
  open(row: Row = {}) {
    this.error.set('');
    this.draft = { ...row };
    if (this.table() === 'contact')
      for (const key of ['week', 'friday', 'weekend'])
        this.draft[key] = row['opening_hours']?.[key] ?? '';
    for (const key of checks) this.draft[key] ??= false;
    this.dialog().nativeElement.showModal();
  }
  async save() {
    const table = this.table();
    const values: Row = {};
    for (const k of this.columns()) {
      const v = this.draft[k];
      values[k] = typeof v === 'string' ? v.trim() || null : (v ?? null);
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
      await this.load();
    } catch (e) {
      this.error.set(
        'Échec de l’enregistrement. Vérifiez les champs et les doublons. ' +
          (e instanceof Error ? e.message : ''),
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
