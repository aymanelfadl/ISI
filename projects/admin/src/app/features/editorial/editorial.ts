import { SaveAction } from '../../shared/save-action';
import { Component, inject, signal } from '@angular/core';
import { Changes } from '../../shared/changes';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Icon } from '@shared/ui/icon/icon';
import { signMedia, type Asset } from '@shared/supabase/media';
import { contentClient, NewsStore } from '../news/news-store';
import {
  type Area,
  type Tab,
  type Row,
  type Field,
  tabs,
  sections,
  sectionGroups,
  tables,
  ids,
  diagrams,
  fieldsFor,
  formValues,
  payload,
  needsImage,
} from './fields';
import { readHomeSelection } from './home-selection';
import { editorialIcons } from './icons';

const additions = new Set<Tab>(['notebook', 'fact', 'career', 'categories']);
const owners: Record<string, [string, string]> = {
  'home.faculty': ['enseignants', 'Gérer les enseignants'],
  'home.programme': ['programme', 'Gérer les modules'],
  'home.news': ['actualites', 'Choisir les actualités'],
  'home.reviews': ['alumni', 'Choisir les témoignages'],
  'home.partners': ['alumni', 'Choisir les partenaires'],
  'home.admission': ['admission', 'Gérer les admissions'],
};
const tabParents: Partial<Record<Tab, string>> = {
  fact: 'programme.facts',
  career: 'programme.careers',
  notebook: 'home.notebook',
};
const linkNames: Record<string, string> = {
  student_portal: 'Espace étudiant',
  university: 'Université',
  linkedin: 'LinkedIn',
  credit: 'Crédit du site',
};

@Component({
  imports: [SaveAction, FormsModule, RouterLink, Icon],
  templateUrl: './editorial.html',
  styleUrl: './editorial.css',
})
export class Editorial {
  readonly route = inject(ActivatedRoute).snapshot.data;
  readonly area = this.route['path'] as Area;
  readonly groups = tabs[this.area];
  readonly connect = inject(contentClient);
  private readonly news = inject(NewsStore);
  readonly error = signal('');
  readonly feedback = signal('');
  readonly busy = signal(false);
  readonly rows = signal<Row[]>([]);
  readonly notebookRows = signal<Row[]>([]);
  readonly siteCanvasGroups = signal<{ title: string; rows: Row[] }[]>([]);
  readonly selected = signal<Row | null>(null);
  readonly inlineEdit = signal<{ key: string; field: Field } | null>(null);
  readonly inlineRow = signal<Row | null>(null);
  readonly inlineDraft = signal('');
  readonly inlineSaved = signal('');
  readonly inlineError = signal('');
  readonly imageDialogOpen = signal(false);
  readonly compact = signal(false);
  readonly icons = editorialIcons;
  readonly owners = owners;
  readonly diagrams = diagrams;
  readonly illustrations = {
    weave: 'Tressage',
    cube: 'Cube',
    surface: 'Surface',
    network: 'Réseau',
    circuit: 'Circuit',
  };
  readonly languages = { ar: 'Arabe', fr: 'Français', en: 'Anglais' };
  readonly entries = Object.entries;
  tab: Tab = this.groups[0][0];
  pages: Row[] = [];
  images: Row[] = [];
  notebookCover: Row | null = null;
  coordinator?: Row;
  parentVisible = true;
  selection: Record<string, string[]> | null = null;
  fields: Field[] = [];
  values: Row = {};
  published = false;
  approved = false;
  dirty = false;
  loaded = false;
  private initial = '';
  private readonly changes = inject(Changes);
  constructor() {
    this.changes.track(() => this.dirty || !!this.inlineEdit());
    void this.load(this.tab);
  }
  get table() {
    return tables[this.tab];
  }
  get primary() {
    return ids[this.table] ?? 'id';
  }
  get canAdd() {
    return additions.has(this.tab);
  }
  inlineTextFields(row: Row): Field[] {
    return row['_source'] === 'notebook_entries'
      ? fieldsFor('notebook', 'notebook').filter((field) =>
          ['text', 'long', 'lines', 'image'].includes(field.kind),
        )
      : this.homeTextFields(row);
  }
  siteInlineFields(row: Row): Field[] {
    let tab: Tab;
    if (row['_source'] === 'site_pages') tab = 'pages';
    else if (row['_source'] === 'site_links') tab = 'links';
    else if (row['_source'] === 'news_categories') tab = 'categories';
    else tab = row['key']?.startsWith('site.') ? 'identity' : 'copy';
    return fieldsFor(tab, row['key'] ?? '').filter((field) =>
      ['text', 'long', 'image'].includes(field.kind),
    );
  }
  siteFieldStyle(field: Field): string {
    if (field.name === 'heading') return 'site-title';
    if (field.name === 'next_heading') return 'site-subheading';
    if (field.name === 'eyebrow') return 'site-kicker';
    if (field.name === 'nav_label') return 'site-meta-copy';
    if (field.name === 'primary_label') return 'site-action';
    if (field.name === 'secondary_label') return 'site-secondary-action';
    if (field.name === 'browser_title') return 'site-meta-copy';
    if (field.kind === 'long' || ['intro', 'body', 'next_detail'].includes(field.name)) return 'site-body-copy';
    return 'site-inline-copy';
  }
  homeTextFields(row: Row): Field[] {
    return fieldsFor('home', row['key']).filter(
      (field) =>
        ['text', 'long', 'image'].includes(field.kind) &&
        !field.name.endsWith('_label') &&
        field.name !== 'details.discover',
    );
  }
  rowKey(row: Row): string {
    return String(
      ['notebook_entries', 'news_categories'].includes(row['_source'])
        ? row['id']
        : row['key'] ?? row['id'],
    );
  }
  textValue(row: Row, field: Field): string {
    const value = field.kind === 'lines'
      ? row[field.name]?.join('\n')
      : field.name.startsWith('details.')
      ? row['details']?.[field.name.slice(8)]
      : row[field.name];
    return value ?? '';
  }
  imageFor(row: Row, field: Field): Row | undefined {
    return this.images.find((image) => image['id'] === row[field.name]);
  }
  portraitField(row: Row): Field | undefined {
    return this.inlineTextFields(row).find((field) => field.name === 'portrait_id');
  }
  startInlineEdit(row: Row, field: Field) {
    if (this.busy()) return;
    this.error.set('');
    this.inlineError.set('');
    this.inlineSaved.set('');
    this.inlineDraft.set(this.textValue(row, field));
    this.inlineRow.set(row);
    this.inlineEdit.set({ key: this.rowKey(row), field });
    this.imageDialogOpen.set(field.kind === 'image');
  }
  cancelInlineEdit() {
    this.inlineEdit.set(null);
    this.inlineRow.set(null);
    this.inlineDraft.set('');
    this.imageDialogOpen.set(false);
    this.error.set('');
    this.inlineError.set('');
  }
  async saveInline(row: Row) {
    const edit = this.inlineEdit();
    if (!edit || this.busy()) return;
    const value = this.inlineDraft().trim();
    const field = edit.field;
    if (field.required && !value) {
      this.inlineError.set(`${field.label} ne peut pas être vide.`);
      return;
    }
    const selectedImage = field.kind === 'image' ? this.images.find((image) => image['id'] === value) : null;
    if (field.kind === 'image' && row['published'] && !selectedImage?.['alt_text']?.trim()) {
      this.inlineError.set('Choisissez une image avec un texte alternatif pour cette rubrique publiée.');
      return;
    }
    const patch: Row = field.kind === 'lines'
      ? { [field.name]: value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean) }
      : field.name.startsWith('details.')
        ? { details: { ...row['details'], [field.name.slice(8)]: value } }
        : { [field.name]: value || null };
    const tableName = row['_source'] ?? (row['key'] ? 'site_sections' : 'notebook_entries');
    const primaryKey = ['notebook_entries', 'news_categories'].includes(tableName) ? 'id' : 'key';
    if (row['newRecord']) {
      const prefix = row['key'].split('.')[0];
      patch['key'] = row['key'];
      patch['page_key'] = prefix === 'site' ? null : prefix === 'news' ? 'actualites' : prefix;
    }
    this.busy.set(true);
    this.error.set('');
    this.inlineError.set('');
    try {
      const db = await this.connect();
      const query = db.from(tableName);
      const result = row['newRecord']
        ? await query.insert(patch).select('*').single()
        : await query.update(patch).eq(primaryKey, row[primaryKey]).select('*').single();
      if (result.error || !result.data) throw result.error;
      const saved: Row = {
        ...(result.data as unknown as Row),
        _source: tableName,
      };
      if (tableName === 'site_sections' && saved['key'] === 'home.notebook') this.notebookCover = saved;
      this.rows.update((items) => items.map((item) => (this.rowKey(item) === this.rowKey(saved) ? saved : item)));
      this.notebookRows.update((items) =>
        items.map((item) => (this.rowKey(item) === this.rowKey(saved) ? saved : item)),
      );
      this.siteCanvasGroups.update((groups) =>
        groups.map((group) => ({
          ...group,
          rows: group.rows.map((item) => (this.rowKey(item) === this.rowKey(saved) ? saved : item)),
        })),
      );
      this.inlineSaved.set(`${this.rowKey(saved)}.${field.name}`);
      this.inlineEdit.set(null);
      this.inlineRow.set(null);
      this.inlineDraft.set('');
      this.imageDialogOpen.set(false);
    } catch {
      this.inlineError.set('Enregistrement impossible. Votre modification est conservée ; réessayez.');
    } finally {
      this.busy.set(false);
    }
  }
  chooseImage(row: Row, assetId: string) {
    this.inlineDraft.set(assetId);
  }
  inlineChanged(row: Row, field: Field): boolean {
    return this.inlineDraft() !== this.textValue(row, field);
  }
  get hasPublication() {
    return !['pages', 'semesters', 'tracks', 'categories'].includes(this.tab);
  }
  get faculty() {
    return this.selected()?.['key'] === 'home.faculty';
  }
  get photo() {
    return this.images.find(
      (x) => x['id'] === (this.values['image_id'] ?? this.values['portrait_id']),
    );
  }
  get approvedSpeaker() {
    return this.approved ? this.coordinator : undefined;
  }
  title(r: Row) {
    return (
      r['moduleName'] ||
      sections[r['key']] ||
      linkNames[r['key']] ||
      r['nav_label'] ||
      r['name'] ||
      r['label'] ||
      r['key'] ||
      'Nouvel élément'
    );
  }
  status(r: Row) {
    if (r['newRecord']) return 'À compléter';
    if (!this.hasPublication) return 'Référence';
    if (!r['published']) return 'Brouillon';
    if (
      r['key'] === 'home.faculty' &&
      (!this.coordinator || r['speaker_id'] !== this.coordinator['id'])
    )
      return 'Masqué · attribution à revoir';
    if (this.selection?.[r['key']]?.length === 0) return 'Masqué · sélection vide';
    if (!this.parentVisible) return 'Masqué · rubrique en brouillon';
    if (r['blocked']) return 'Masqué · module ou enseignant privé';
    return 'Publié';
  }
  canLeave() {
    return this.changes.canLeave();
  }
  private snapshot() {
    return JSON.stringify([this.values, this.published, this.approved]);
  }
  change() {
    this.dirty = this.snapshot() !== this.initial;
    this.feedback.set('');
    this.error.set('');
  }
  select(r: Row, force = false) {
    if (!force && !this.canLeave()) return;
    this.selected.set(r);
    this.fields = fieldsFor(this.tab, r['key'] ?? '');
    this.values = formValues(this.fields, r);
    this.published = !!r['published'];
    this.approved = !!this.coordinator && r['speaker_id'] === this.coordinator['id'];
    this.initial = this.snapshot();
    this.dirty = false;
    this.error.set('');
    this.feedback.set('');
  }
  add() {
    const position = Math.max(-1, ...this.rows().map((r) => r['position'] ?? -1)) + 1;
    this.select({ newRecord: true, position });
  }
  async load(tab: Tab, focus?: string | number) {
    if (this.busy() || !this.canLeave()) return;
    this.busy.set(true);
    this.loaded = false;
    this.dirty = false;
    this.tab = tab;
    this.selected.set(null);
    this.rows.set([]);
    this.error.set('');
    this.feedback.set('');
    try {
      const db = await this.connect();
      const read = async (table: string, columns = '*'): Promise<Row[]> => {
        const { data, error } = await db.from(table).select(columns);
        if (error) throw error;
        return data as unknown as Row[];
      };
      const isSection = this.table === 'site_sections';
      const [slots, records, notebookRecords, pages, teachers, assets, modules, selection, siteLinks, siteCategories] = await Promise.all([
        read('site_sections'),
        isSection ? [] : read(this.table),
        tab === 'home' ? read('notebook_entries').catch(() => []) : [],
        isSection ? read('site_pages', 'key,nav_label') : [],
        tab === 'home' || tab === 'lessons'
          ? read('teachers', 'id,name,role,academic_title,coordinator,published')
          : [],
        isSection || tab === 'notebook' || this.area === 'site'
          ? read('assets', 'id,name,path,mime_type,alt_text,students(id)')
          : [],

        tab === 'lessons'
          ? read('modules', 'id,name,teacher_id,semester_id,position,published')
          : [],
        tab === 'home' ? readHomeSelection(db).catch(() => null) : null,
        this.area === 'site' ? read('site_links') : [],
        this.area === 'site' ? read('news_categories') : [],
      ]);
      const cover = slots.find((s) => s['key'] === 'home.notebook');
      this.notebookCover = tab === 'notebook' && cover ? { ...cover, _source: 'site_sections' } : null;
      this.selection = selection;
      this.coordinator = teachers.find((t) => t['published'] && t['coordinator']);
      this.parentVisible =
        !tabParents[tab] || slots.some((s) => s['key'] === tabParents[tab] && s['published']);
      this.pages = tab === 'pages' ? records : pages;

      this.images = assets
        .filter((a) => a['mime_type'].startsWith('image/') && !a['students']?.length)
        .sort((a, b) => a['name'].localeCompare(b['name'], 'fr'));
      if (this.images.length) {
        const url = await signMedia(db, this.images as Asset[]).catch(() => () => '');
        for (const a of this.images) a['url'] = url(a as Asset);
      }
      let list: Row[];
      if (isSection) {
        list = Object.keys(sectionGroups[tab as keyof typeof sectionGroups]).map(
          (key) => slots.find((s) => s['key'] === key) ?? { key, newRecord: true },
        );
      } else if (tab === 'lessons') {
        list = modules
          .filter((m) => m['teacher_id'] || records.some((r) => r['module_id'] === m['id']))
          .sort((a, b) => a['semester_id'] - b['semester_id'] || a['position'] - b['position'])
          .map((m) => {
            const lesson = records.find((r) => r['module_id'] === m['id']);
            return {
              module_id: m['id'],
              moduleName: 'S' + m['semester_id'] + ' · ' + m['name'],
              blocked:
                !m['published'] ||
                !teachers.some((t) => t['id'] === m['teacher_id'] && t['published']),
              newRecord: !lesson,
              ...lesson,
            };
          });
      } else if (tab === 'links') {
        list = Object.keys(linkNames).map(
          (key) => records.find((r) => r['key'] === key) ?? { key, newRecord: true },
        );
      } else if (tab === 'pages') {
        list = [
          'home',
          'programme',
          'admission',
          'enseignants',
          'promotions',
          'actualites',
          'alumni',
          'contact',
        ].map((key) => records.find((r) => r['key'] === key) ?? { key, newRecord: true });
      } else {
        list = records
          .filter((r) => this.table !== 'programme_items' || r['kind'] === tab)
          .sort((a, b) =>
            tab === 'semesters'
              ? a['id'] - b['id']
              : (a['position'] ?? 0) - (b['position'] ?? 0) ||
                this.title(a).localeCompare(this.title(b), 'fr'),
          );
      }
      if (tab === 'notebook') list = list.map((row) => ({ ...row, _source: 'notebook_entries' }));
      if (this.area === 'site') {
        const source = (items: Row[], table: string) => items.map((row) => ({ ...row, _source: table }));
        const identityKeys = Object.keys(sectionGroups.identity);
        const copyKeys = Object.keys(sectionGroups.copy);
        const byResponsibility: Record<string, { title: string; rows: Row[] }> = {
          pages: { title: 'Pages et navigation', rows: source(records, 'site_pages') },
          identity: {
            title: 'Identité du site',
            rows: source(slots.filter((row) => identityKeys.includes(row['key'])), 'site_sections'),
          },
          copy: {
            title: 'Textes et images',
            rows: source(slots.filter((row) => copyKeys.includes(row['key'])), 'site_sections'),
          },
          links: { title: 'Liens externes', rows: source(siteLinks, 'site_links') },
          categories: { title: 'Catégories', rows: source(siteCategories, 'news_categories') },
        };
        this.siteCanvasGroups.set(byResponsibility[tab] ? [byResponsibility[tab]] : []);
      } else {
        this.siteCanvasGroups.set([]);
      }
      this.rows.set(list);
      this.notebookRows.set(
        tab === 'home' ? notebookRecords.map((row) => ({ ...row, _source: 'notebook_entries' })) : [],
      );
      this.loaded = true;
      if (list.length) this.select(list.find((r) => r[this.primary] === focus) ?? list[0], true);
    } catch (e) {
      this.error.set(
        ['PGRST205', '42P01', '42703', 'PGRST204'].includes((e as Row)?.['code'])
          ? 'Cette rubrique n’est pas encore disponible. Demandez à l’administrateur de vérifier la configuration.'
          : 'Lecture impossible. Vérifiez votre connexion et vos droits, puis réessayez.',
      );
    } finally {
      this.busy.set(false);
    }
  }

  prepare(row: Row) {
    const out = payload(this.fields, this.values, row);
    if (this.hasPublication) out['published'] = this.published;
    if (this.published && this.photo && !this.photo['alt_text']?.trim()) {
      throw Error(
        'Ajoutez un texte alternatif à cette image dans la médiathèque avant publication.',
      );
    }
    if (this.table === 'site_sections') {
      const key = row['key'];
      if (this.published) {
        for (const f of this.fields) {
          if (['heading', 'body', 'image_id'].includes(f.name) && !out[f.name])
            throw Error('Publication impossible · ' + f.label + ' manquant.');
        }
        if (needsImage(key) && !this.photo?.['url'])
          throw Error('Choisissez une image disponible dans la médiathèque.');
      }
      if (this.faculty) {
        if (this.published && (!this.approvedSpeaker || !out['primary_label']))
          throw Error('Confirmez l’attribution et renseignez le bouton vers Enseignants.');
        out['speaker_id'] = this.approvedSpeaker?.['id'] ?? null;
      }
      if (row['newRecord']) {
        const prefix = key.split('.')[0];
        out['page_key'] = prefix === 'site' ? null : prefix === 'news' ? 'actualites' : prefix;
      }
    }
    if (this.tab === 'notebook' && this.published && !this.photo?.['url'])
      throw Error('Sélectionnez un portrait disponible.');
    if (row['newRecord']) {
      if (row[this.primary]) out[this.primary] = row[this.primary];
      if (this.canAdd && this.tab !== 'categories') out['key'] = crypto.randomUUID();
      if (this.table === 'programme_items') out['kind'] = this.tab;
    }
    return out;
  }
  async save() {
    const row = this.selected();
    if (!row || this.busy()) return;
    this.error.set('');
    this.feedback.set('');
    let data: Row;
    try {
      data = this.prepare(row);
    } catch (e) {
      this.error.set((e as Error).message);
      return;
    }
    this.busy.set(true);
    let id: string | number;
    try {
      const table = (await this.connect()).from(this.table);
      const write = row['newRecord']
        ? table.insert(data)
        : table.update(data).eq(this.primary, row[this.primary]);
      const saved = await write.select('*').single();
      if (saved.error || !saved.data) throw saved.error;
      id = saved.data[this.primary];
      this.dirty = false;
    } catch (e) {
      this.error.set(
        (e as Row)?.['code'] === '23505'
          ? 'Cet élément existe déjà. Vérifiez le nom ou modifiez l’élément existant.'
          : 'Enregistrement impossible. Vérifiez les champs et la connexion. Votre saisie est conservée.',
      );
      return;
    } finally {
      this.busy.set(false);
    }
    if (this.tab === 'categories') await this.news.load();
    await this.load(this.tab, id);
    if (this.loaded) this.feedback.set('Modifications enregistrées.');
    else this.error.set('Enregistrement effectué. Actualisez pour relire les modifications.');
  }
}
