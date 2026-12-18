import { it, expect } from 'vitest';
import type { SupabaseClient } from '@supabase/supabase-js';
import { readArticles } from './articles';
import { publishedContent } from './public-content';

function fixture(tables: Record<string, object[]>, denied: string[] = []) {
  return {
    from(table: string) {
      const rows = tables[table] ?? [];
      return {
        data: rows,
        select() {
          return this;
        },
        order() {
          return this;
        },
        range(start: number, end: number) {
          this.data = rows.slice(start, end + 1);
          return this;
        },
        returns() {
          if (denied.includes(table)) return { data: null, error: { status: 403 } };
          return { data: this.data, count: rows.length };
        },
      };
    },
    storage: {
      from: () => ({
        createSignedUrls: async (paths: string[]) => ({
          data: paths.map((path) => ({ path, signedUrl: 'signed/' + path })),
        }),
      }),
    },
  } as unknown as SupabaseClient;
}
it('loads every article page and signs covers and ordered attachments', async () => {
  const articles = Array.from({ length: 1001 }, (_, id) => ({
    id,
    category: { name: 'Test' },
    cover: { path: 'image' },
    article_attachments: [
      { position: 2, asset: { path: 'second' } },
      { position: 1, asset: { path: 'first' } },
    ],
  }));
  const data = await readArticles(fixture({ articles }));
  expect(data).toHaveLength(1001);
  expect(data[1000].image).toBe('signed/image');
  expect(data[1000].attachments.map((a) => a.url)).toEqual(['signed/first', 'signed/second']);
});
it('maps visitor results and keeps empty sections empty', async () => {
  const data = await publishedContent(
    fixture({
      contact: [{ opening_hours: { week: '9h', friday: '10h', weekend: 'Fermé' } }],
      teachers: [{ id: 't', name: 'Professeur' }],
      modules: [{ teacher_id: 't', semester_id: 1, track_code: null, name: 'Cours' }],
      admission_items: [{ section: 'documents', label: 'Diplôme' }],
      employers: [{ name: 'Partenaire', logo: { path: 'logo' } }],
    }),
  );
  expect(data.contact.openingHours.friday).toBe('10h');
  expect(data.programme.semesterModules.s1.modules[0].prof).toBe('Professeur');
  expect(data.programme.semesterModules.s2.modules).toEqual([]);
  expect(data.admission.sections[1].items[0].label).toBe('Diplôme');
  expect(data.partners[0].logo).toBe('signed/logo');
  expect(data.albums).toEqual([]);
  expect(data.news).toEqual([]);
});

it('keeps the configured contact page usable when testimonials return 403', async () => {
  const tables = {
    contact: [{ email: 'live@example.org' }],
    testimonials: [{ student: { name: 'Public' }, review: 'OK' }],
  };
  const partial = await publishedContent(fixture(tables, ['testimonials']));
  expect(partial.contact.email).toBe('live@example.org');
  expect(partial.alumni).toEqual([]);
  expect([...partial.failures]).toEqual(['testimonials']);
  const retried = await publishedContent(fixture(tables));
  expect(retried.failures.size).toBe(0);
  expect(retried.alumni[0].review).toBe('OK');
});
it('never substitutes demo records when visitor queries fail', async () => {
  const data = await publishedContent(
    fixture({ admission_faq: [{ question: 'Public' }] }, [
      'articles',
      'promotions',
      'teachers',
      'modules',
      'contact',
      'admission_items',
    ]),
  );
  expect(data.news).toEqual([]);
  expect(data.albums).toEqual([]);
  expect(data.teachers).toEqual([]);
  expect(data.programme.semesterModules.s1.modules).toEqual([]);
  expect(data.contact.email).toBe('');
  expect(data.admission.sections.every((s) => !s.items.length)).toBe(true);
  expect(data.admission.faq[0].q).toBe('Public');
  expect(data.failures.size).toBe(6);
});

it('joins courses using remote IDs and uses the supplied semester and track labels', async () => {
  const content = await publishedContent(
    fixture({
      semesters: [{ id: 3, name: 'Nouveau semestre' }],
      tracks: [{ code: 'custom', name: 'Autre parcours', icon: 'books' }],
      teachers: [{ id: 'stable', name: 'Enseignant renommé', coordinator: true }],
      modules: [
        { name: 'Option', semester_id: 3, track_code: 'custom', teacher_id: 'stable' },
        { name: 'Invité', semester_id: 3, track_code: null, external_instructor: 'Externe' },
      ],
    }),
  );
  const third = content.programme.semesterModules.s3;
  expect(third.name).toBe('Nouveau semestre');
  expect(third.options).toHaveLength(1);
  expect(third.options[0].shortName).toBe('Autre parcours');
  expect(third.options[0].modules[0]).toMatchObject({
    teacherId: 'stable',
    prof: 'Enseignant renommé',
  });
  expect(third.commonModules[0].prof).toBe('Externe');
});

it('renders only returned students and testimonials and signs their portraits', async () => {
  const content = await publishedContent(
    fixture({
      promotions: [
        {
          id: 'group',
          start_year: 2024,
          end_year: 2026,
          students: [
            {
              id: 'student',
              name: 'Profil',
              photo: { path: 'portrait' },
              quote: 'Citation',
              position: 0,
            },
          ],
        },
      ],
      testimonials: [
        { id: 'hidden', student: null },
        {
          id: 'visible',
          student: { name: 'Profil', promotion: { start_year: 2024 } },
          company: { name: 'Entreprise' },
          homepage: true,
          review: 'Témoignage',
        },
      ],
    }),
  );
  expect(content.albums[0].students[0]).toMatchObject({
    photo: { src: 'signed/portrait' },
    name: 'Profil',
    page: 0,
  });
  expect(content.alumni).toHaveLength(1);
  expect(content.alumni[0]).toMatchObject({ id: 'visible', company: 'Entreprise', promo: 2024 });
});
