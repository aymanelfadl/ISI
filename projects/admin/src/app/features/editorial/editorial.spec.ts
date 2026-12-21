import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { contentClient } from '../news/news-store';
import { Editorial } from './editorial';
import { fieldsFor, formValues, payload, type Row } from './fields';
import { reviewStatus } from '../collection/schema';
import { routes } from '../../routes';

function setup(path = 'accueil', missing = false) {
  const tables: Record<string, Row[]> = {
    site_sections: [
      {
        key: 'home.faculty',
        heading: 'Équipe',
        body: 'Citation originale',
        image_id: 'image',
        speaker_id: 'teacher',
        published: true,
        primary_label: 'Équipe',
        primary_page_key: 'enseignants',
      },
    ],
    site_pages: [{ key: 'enseignants', nav_label: 'Équipe' }],
    teachers: [
      {
        id: 'teacher',
        name: 'Professeur',
        role: 'Responsable',
        speciality: 'Cloud',
        published: true,
        coordinator: true,
      },
    ],
    assets: [
      { id: 'image', name: 'Campus', alt_text: 'Entrée', path: 'photo', mime_type: 'image/webp' },
      {
        id: 'private',
        students: [{ id: 'student' }],
        name: 'Portrait',
        path: 'student',
        mime_type: 'image/webp',
      },
    ],
    students: [{ photo_id: 'private' }],
    programme_items: [],
    module_lessons: [],
    modules: [
      { id: 'course', name: 'Module', teacher_id: 'teacher', published: true, semester_id: 1 },
    ],
  };
  const signed = vi.fn(async (paths: string[]) => ({
    data: paths.map((path) => ({ path, signedUrl: 'signed/' + path })),
  }));
  const update = vi.fn((table: string, data: Row, column: string, id: string) => {
    const row = tables[table].find((r) => r[column] === id)!;
    Object.assign(row, data);
    return { data: row, error: null };
  });
  const db = {
    storage: { from: () => ({ createSignedUrls: signed }) },
    from: (table: string) => ({
      select: () =>
        missing
          ? { error: { code: 'PGRST205' } }
          : { data: structuredClone(tables[table] ?? []), error: null },
      update: (changes: Row) => ({
        eq: (column: string, id: string) => ({
          select: () => ({ single: () => update(table, changes, column, id) }),
        }),
      }),
      insert: (data: Row) => ({
        select: () => ({
          single: () => {
            const row = { id: 'created', ...data };
            tables[table].push(row);
            return { data: row, error: null };
          },
        }),
      }),
    }),
  };
  TestBed.configureTestingModule({
    providers: [
      provideRouter([]),
      { provide: contentClient, useValue: async () => db },
      { provide: ActivatedRoute, useValue: { snapshot: { data: { path, label: 'Test' } } } },
    ],
  });
  const fixture = TestBed.createComponent(Editorial);
  const page = fixture.componentInstance;
  return { fixture, page, tables, signed, update };
}
describe('Édition du contenu', () => {
  it('routes editorial screens before the collection fallback', () => {
    for (const path of ['accueil', 'site', 'programme/contenu']) {
      const matches = routes.filter((r) => r.path === path);
      expect(matches).toHaveLength(1);
      expect(matches[0].data?.['path']).toBe(path);
    }
  });
  it('edits the quote through the rendered form and rereads it without changing the teacher', async () => {
    const { page, fixture, update, tables, signed } = setup();
    await vi.waitFor(() => expect(page.loaded).toBe(true));
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    const quote = () =>
      root.querySelector<HTMLButtonElement>(
        'button[aria-label="Modifier : Message du coordonnateur"]',
      )!;
    expect(quote().textContent).toContain('Citation originale');
    quote().click();
    fixture.detectChanges();
    await fixture.whenStable();
    const message = root.querySelector('textarea') as HTMLTextAreaElement;
    expect(message.value).toBe('Citation originale');
    expect(signed).toHaveBeenCalledWith(['photo'], 3600);
    message.value = 'Nouveau message';
    message.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(page.inlineDraft()).toBe('Nouveau message');
    root.querySelector<HTMLButtonElement>('.inline-actions button.primary')!.click();
    await vi.waitFor(() => expect(page.inlineSaved()).toBe('home.faculty.body'));
    expect(update).toHaveBeenCalledWith(
      'site_sections',
      { body: 'Nouveau message' },
      'key',
      'home.faculty',
    );
    expect(page.inlineEdit()).toBeNull();
    await page.load('home');
    fixture.detectChanges();
    expect(quote().textContent).toContain('Nouveau message');
    expect(tables['site_sections'][0]['speaker_id']).toBe('teacher');
    expect(tables['teachers'][0]['speciality']).toBe('Cloud');
  });
  it('requires a fresh attribution after a coordinator change', async () => {
    const { page, tables, update } = setup();
    tables['teachers'][0]['id'] = 'new';
    await vi.waitFor(() => expect(page.loaded).toBe(true));
    const quote = page.rows().find((x) => x['key'] === 'home.faculty')!;
    expect(page.status(quote)).toContain('attribution');
    page.select(quote);
    await page.save();
    expect(update).not.toHaveBeenCalled();
    expect(page.error()).toContain('attribution');
    page.approved = true;
    await page.save();
    expect(page.selected()?.['speaker_id']).toBe('new');
  });
  it('preserves the draft on a refused write', async () => {
    const { page, update } = setup();
    await vi.waitFor(() => expect(page.loaded).toBe(true));
    page.select(page.rows().find((x) => x['key'] === 'home.faculty')!);
    page.values['body'] = 'Encore en rédaction';
    page.change();
    update.mockImplementationOnce(() => {
      throw Error('offline');
    });
    await page.save();
    expect(page.dirty).toBe(true);
    expect(page.error()).toContain('conservée');
    expect(page.values['body']).toBe('Encore en rédaction');
  });
  it('creates a programme fact and a lesson against a stable module ID', async () => {
    const { page, tables } = setup('programme/contenu');
    await vi.waitFor(() => expect(page.loaded).toBe(true));
    await page.load('fact');
    page.add();
    page.values = { label: 'Durée', icon: 'books', position: 1, value: 'Deux ans' };
    await page.save();
    expect(tables['programme_items'][0]).toMatchObject({
      kind: 'fact',
      position: 1,
      published: false,
    });
    await page.load('lessons');
    page.values = {
      heading: 'Méthode',
      definition: 'Texte',
      diagram_key: 'steps',
      labels: 'A\nB\nC',
    };
    await page.save();
    expect(tables['module_lessons'][0]).toMatchObject({
      module_id: 'course',
      labels: ['A', 'B', 'C'],
    });
  });
  it('disables editing when the database predates the schema', async () => {
    const { page } = setup('site', true);
    await vi.waitFor(() => expect(page.error()).toContain('vérifier la configuration'));
    expect(page.selected()).toBeNull();
    expect(page.loaded).toBe(false);
  });
  it('preserves unrelated details and refuses incomplete links or drawings', () => {
    const row = {
      key: 'home.hero',
      details: { degree: 'Master', discover: 'Explorer', legacy: 'kept' },
    };
    const fields = fieldsFor('home', row.key);
    const values = formValues(fields, row);
    values['details.degree'] = 'Modifié';
    expect(payload(fields, values, row)['details']).toEqual({ ...row.details, degree: 'Modifié' });
    expect(() => payload(fields, { ...values, primary_label: 'Orphan' }, row)).toThrow(
      /destination/,
    );
    expect(() =>
      payload(
        fieldsFor('lessons', ''),
        { heading: 'A', definition: 'B', labels: 'Une ligne', diagram_key: 'steps' },
        {},
      ),
    ).toThrow(/libellés/);
  });
  it('distinguishes hidden linked reviews from approved independent bylines', () => {
    const linked = { student_id: 'one', published: true };
    expect(
      reviewStatus(linked, [{ id: 'one', published: true, promotion: { published: false } }]),
    ).toContain('promotion privée');
    expect(reviewStatus(linked, [])).toContain('étudiant privé');
    expect(reviewStatus({ published: true, byline_name: 'Nom' }, [])).toContain('indépendant');
  });
});

it('shows only eligible records in homepage selections and respects explicit positions', async () => {
  const { homeSelection } = await import('./home-selection');
  const story = {
    homepage: true,
    state: 'published',
    publish_at: '2020-01-01',
    title: 'Original',
    headline: 'Short',
  };
  const selected = homeSelection(
    [story, { ...story, archive_at: '2021-01-01' }, { ...story, state: 'draft' }],
    [
      {
        homepage: true,
        published: true,
        student_id: 'x',
        student: { published: true, promotion: { published: false } },
      },
      { homepage: true, published: true, student_id: null, byline_name: 'Author' },
    ],
    [
      { name: 'B', home_position: 1, published: true },
      { name: 'A', home_position: 0, published: true },
      { name: 'Other', published: true },
    ],
    Date.parse('2026-01-01'),
  );
  expect(selected).toEqual({
    'home.news': ['Short'],
    'home.reviews': ['Author'],
    'home.partners': ['A', 'B'],
  });
});

it('keeps an informative photo out of publication until it has alt text', async () => {
  const { page, update } = setup();
  await vi.waitFor(() => expect(page.loaded).toBe(true));
  page.select(page.rows().find((r) => r['key'] === 'home.faculty')!);
  page.images[0]['alt_text'] = '';
  await page.save();
  expect(page.error()).toContain('texte alternatif');
  expect(update).not.toHaveBeenCalled();
  page.published = false;
  await page.save();
  expect(update).toHaveBeenCalledOnce();
});
