import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Title } from '@angular/platform-browser';
import { PUBLIC_CONTENT } from './published';
import { routes } from '../../app.routes';
import { NewsArticle } from '../../features/news/news-article/news-article';
import { pageKeys } from './editorial';
import { FacultyIntroduction } from '../../features/home/sections/faculty-introduction/faculty-introduction';
import { Programme } from '../../features/programme/programme';
import { teachingTeam } from '../../features/teachers/teaching-team';
import { it, expect, vi } from 'vitest';
import { Chalk } from '../../features/teachers/living-board/chalk';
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
        or() {
          return this;
        },
        eq(field: string, value: unknown) {
          this.data = this.data.filter((row) => Reflect.get(row, field) === value);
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
    testimonials: [{ student: { name: 'Public', promotion: { start_year: 2024 } }, review: 'OK' }],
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

it('restores the three GL modules for the two-track curriculum and respects published GL data', async () => {
  const tracks = [{ code: 'crs' }, { code: 'sd' }];
  const teachers = [
    { id: 'kasmi', name: 'Pr. EL KASMI ALAOUI MOULAY SEDDIQ' },
    { id: 'madrane', name: 'Pr. MADRANE NABIL' },
    { id: 'benabdellah', name: 'Pr. BENABDELLAH CHAOUNI SAMIA' },
  ];
  const db = fixture({ tracks, teachers });
  const home = await publishedContent(db, 'home');
  expect(home.failures.size).toBe(0);
  expect(home.programme.semesterModules.s3.options.find((t) => t.key === 'gl')?.modules).toHaveLength(3);
  const legacy = await publishedContent(db, 'enseignants');
  expect(legacy.failures.size).toBe(0);
  const gl = legacy.programme.semesterModules.s3.options.find((track) => track.key === 'gl');
  expect(gl?.shortName).toBe('Génie Logiciel');
  const team = teachingTeam(gl?.modules ?? [], legacy.teachers);
  expect(team.map((row) => [row.id, row.anchor])).toEqual([
    ['kasmi', 'module-gl-0'],
    ['madrane', 'module-gl-1'],
    ['benabdellah', 'module-gl-2'],
  ]);
  expect(team.map((row) => row.lesson?.heading)).toEqual([
    'Du geste à l’écran',
    'Les couches d’une application',
    'Du concept au modèle',
  ]);
  // The test DOM lacks SVG path geometry. Exercise label placement without rasterizing.
  const line = vi.spyOn(Chalk.prototype, 'line').mockImplementation(() => {});
  const text = vi.spyOn(Chalk.prototype, 'text');
  try {
    for (const { lesson } of team) {
      text.mockClear();
      new Chalk(lesson!);
      expect(text.mock.calls.map(([label]) => label)).toEqual([lesson!.heading, ...lesson!.labels]);
    }
  } finally {
    text.mockRestore();
    line.mockRestore();
  }
  expect(gl?.modules).toHaveLength(3);
  const updated = await publishedContent(
    fixture({
      tracks: [...tracks, { code: 'gl', name: 'Génie Logiciel' }],
      modules: [{ name: 'Architecture', semester_id: 3, track_code: 'gl' }],
    }),
    'programme',
  );
  const options = updated.programme.semesterModules.s3.options;
  expect(options).toHaveLength(3);
  expect(options.find((t) => t.key === 'gl')?.modules.map((m) => m.name)).toEqual(['Architecture']);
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

it('shows only the approved coordinator quote with its signed image and correct speaker', async () => {
  const tables = {
    teachers: [
      {
        id: 'coordinator',
        name: 'Nom complet',
        academic_title: 'Coordonnateur',
        coordinator: true,
        speciality: 'Réseaux',
      },
    ],
    site_pages: [{ key: 'enseignants', nav_label: 'Équipe', nav_icon: 'books' }],
    site_sections: [
      {
        key: 'home.faculty',
        heading: 'Professeurs',
        speaker_id: 'coordinator',
        body: 'Message approuvé',
        primary_page_key: 'enseignants',
        primary_label: 'Découvrir',
        image: { path: 'campus', alt_text: 'Entrée' },
      },
    ],
  };
  const site = await publishedContent(fixture(tables));
  expect(site.sections['home.faculty']).toMatchObject({
    image: 'signed/campus',
    alt: 'Entrée',
    primary: '/enseignants',
  });
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: PUBLIC_CONTENT, useValue: site }],
  });
  const view = TestBed.createComponent(FacultyIntroduction);
  const previous = window.matchMedia;
  try {
    window.matchMedia = () => ({ matches: true }) as MediaQueryList;
    view.detectChanges();
    expect(view.nativeElement.querySelector('blockquote').textContent).toContain(
      'Message approuvé',
    );
    expect(view.nativeElement.querySelector('figcaption').textContent).toContain('Nom complet');
    expect(view.nativeElement.textContent).not.toContain('Réseaux');
  } finally {
    window.matchMedia = previous;
  }
  tables.teachers[0].id = 'replacement';
  expect((await publishedContent(fixture(tables))).sections['home.faculty']).toBeUndefined();
  const missing = await publishedContent(
    fixture({ ...tables, site_sections: [{ ...tables.site_sections[0], image: null }] }),
  );
  expect(missing.failures.has('site_sections')).toBe(true);
  expect(missing.sections['home.faculty']).toBeUndefined();
});

it('keeps sections, notebook media and destinations tied to returned records', async () => {
  const site = await publishedContent(
    fixture({
      site_pages: [
        { key: 'programme', nav_label: 'Formation', next_page_key: 'home', next_heading: 'Retour' },
        { key: 'home', nav_label: 'Début' },
      ],
      site_links: [
        { key: 'credit', published: false, url: 'https://example.org' },
        { key: 'university', url: 'javascript:bad' },
      ],
      site_sections: [
        {
          key: 'home.hero',
          primary_page_key: 'programme',
          secondary_page_key: 'https://example.org',
        },
        { key: 'home.notebook', image: { path: 'cover' } },
        { key: 'home.partners', published: false },
      ],
      notebook_entries: [
        {
          key: 'author',
          diagram_key: 'weave',
          quote_lines: ['Texte'],
          portrait: { path: 'portrait' },
        },
        { key: 'private', published: false },
      ],
      contact: [{ address: 'Complete', footer_address: 'Short' }],
    }),
  );
  expect(site.navigation.map((x) => x.label)).toEqual(['Début', 'Formation']);
  expect(site.pages['programme']?.next?.path).toBe('/');
  expect(site.sections['home.hero']).toMatchObject({ primary: '/programme', secondary: null });
  expect(site.sections['home.partners']).toBeUndefined();
  expect(site.links).toEqual({});
  expect(site.notebook).toMatchObject([
    { lines: ['Texte'], portrait: 'signed/portrait', diagram: 'weave' },
  ]);
  expect(site.contact).toMatchObject({ address: 'Complete', footerAddress: 'Short' });
});

it('renders six programme panels and preserves lessons and previous fragments after a rename', async () => {
  const site = await publishedContent(
    fixture({
      site_pages: [{ key: 'programme', heading: 'Formation' }],
      site_sections: [
        { key: 'programme.facts', heading: 'Repères' },
        { key: 'programme.careers', heading: 'Métiers' },
        { key: 'programme.common', heading: 'Tronc commun' },
      ],
      programme_items: [
        { kind: 'fact', key: 'length', value: '2 ans', icon: 'books' },
        { kind: 'career', key: 'job', label: 'Métier', icon: 'books' },
      ],
      semesters: [1, 2, 3, 4].map((id) => ({
        id,
        name: 'S' + id,
        subtitle: 'Titre ' + id,
        description: id === 4 ? 'Stage édité' : null,
      })),
      teachers: [{ id: 't', name: 'Nom complet', short_name: 'Nom' }],
      modules: [
        {
          id: 'm',
          semester_id: 1,
          track_code: null,
          teacher_id: 't',
          name: 'Nouveau nom',
          icon: 'books',
          anchor: 'module-m',
          legacy_anchors: ['ancien', 'uuid-ancien'],
        },
      ],
      module_lessons: [
        {
          module_id: 'm',
          heading: 'Titre du cours',
          definition: 'Description',
          diagram_key: 'steps',
          labels: ['A', 'B', 'C'],
        },
      ],
    }),
  );
  const courses = site.programme.semesterModules.s1.modules;
  const [row] = teachingTeam(courses, site.teachers);
  expect(row.matches('ancien')).toBe(true);
  expect(row.matches('uuid-ancien')).toBe(true);
  expect(row.matches('module-m')).toBe(true);
  expect(row.lesson).toMatchObject({
    moduleTitle: 'Nouveau nom',
    heading: 'Titre du cours',
    labels: ['A', 'B', 'C'],
  });
  expect(
    teachingTeam([{ ...courses[0], lesson: undefined }], site.teachers)[0].lesson,
  ).toBeUndefined();
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: PUBLIC_CONTENT, useValue: site }],
  });
  const view = TestBed.createComponent(Programme);
  view.detectChanges();
  const el: HTMLElement = view.nativeElement;
  expect(el.querySelectorAll('.curriculum > details')).toHaveLength(6);
  expect(el.textContent).toContain('Stage édité');
  expect(el.querySelector('a[href="/enseignants#module-m"]')?.textContent?.trim()).toBe('Nom');
});

it('separates homepage ordering from directories and never converts a hidden student to a byline', async () => {
  const site = await publishedContent(
    fixture({
      employers: [
        { name: 'Directory' },
        { name: 'B', home_position: 3 },
        { name: 'A', home_position: 0 },
      ],
      testimonials: [
        {
          id: 'private',
          student_id: 'hidden',
          student: null,
          byline_name: 'Never',
          byline_year: 2022,
        },
        {
          id: 'independent',
          student_id: null,
          byline_name: 'Approved',
          byline_year: 2022,
          homepage: true,
          position: 1,
          home_position: 0,
        },
        {
          id: 'linked',
          student_id: 'visible',
          student: { name: 'Visible', promotion: { start_year: 2024 } },
          featured: true,
          homepage: true,
          position: 0,
          home_position: 1,
        },
      ],
    }),
  );
  expect(site.partners).toHaveLength(3);
  expect(site.homePartners.map((x) => x.name)).toEqual(['A', 'B']);
  expect(site.alumni.map((x) => x.name)).toEqual(['Visible', 'Approved']);
  expect(site.homeReviews.map((x) => x.name)).toEqual(['Approved', 'Visible']);
});

it('shows the full event day on both news cards and the article even before the event', async () => {
  const site = await publishedContent(
    fixture({
      articles: [
        {
          slug: 'conference',
          title: 'Conférence',
          state: 'published',
          category: { name: 'Événement' },
          publish_at: '2024-01-01T00:00:00Z',
          display_date: '2099-05-17',
          date_precision: 'day',
          article_attachments: [],
          homepage: true,
        },
      ],
    }),
  );
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), { provide: PUBLIC_CONTENT, useValue: site }],
  });
  const card = TestBed.createComponent(NewsArticle);
  for (const scrapbook of [false, true]) {
    card.componentRef.setInput('article', scrapbook ? site.news[0] : site.homeNews[0]);
    card.componentRef.setInput('scrapbook', scrapbook);
    card.detectChanges();
    const time = card.nativeElement.querySelector('time');
    expect(time.textContent).toBe('17 mai 2099');
    expect(time.dateTime).toBe('2099-05-17');
  }
  const router = await RouterTestingHarness.create('/actualites/conference');
  expect(router.routeNativeElement?.textContent).toContain('17 mai 2099');
});

it('uses only visible stories for ordering and keeps month precision independent of publication', async () => {
  const story = {
    state: 'published',
    category: { name: 'Test' },
    publish_at: '2024-01-01T00:00:00Z',
    article_attachments: [],
    homepage: true,
  };
  const site = await publishedContent(
    fixture({
      articles: [
        {
          ...story,
          id: 'a',
          title: 'Long',
          headline: 'Court',
          display_date: '2023-05-01',
          date_precision: 'month',
          position: 2,
          home_position: 0,
        },
        { ...story, id: 'b', title: 'Autre', position: 1, home_position: 1 },
        { ...story, id: 'expired', archive_at: '2024-02-01T00:00:00Z' },
        { ...story, id: 'future', publish_at: '2999-01-01T00:00:00Z' },
        { ...story, id: 'archived', state: 'archived' },
      ],
    }),
  );
  expect(site.news.map((x) => x.id)).toEqual(['b', 'a']);
  expect(site.news[0]).toMatchObject({ date: '1 janvier 2024', dateTime: '2024-01-01' });
  expect(site.homeNews.map((x) => x.id)).toEqual(['a', 'b']);
  expect(site.homeNews[0]).toMatchObject({
    headline: 'Court',
    title: 'Long',
    date: 'mai 2023',
    dateTime: '2023-05',
  });
});

it('routes every page using its own metadata and keeps private records out of direct navigation', async () => {
  const site = await publishedContent(
    fixture({
      site_pages: pageKeys.map((key) => ({
        key,
        heading: 'Heading ' + key,
        browser_title: 'Title ' + key,
        nav_label: key,
        nav_icon: 'books',
      })),
      site_sections: [
        { key: 'home.hero', heading: 'Heading home', details: {} },
        { key: 'home.news', heading: 'News' },
        { key: 'home.reviews', heading: 'Reviews' },
        { key: 'home.partners', heading: 'Partners' },
      ],
      promotions: [{ published: false, students: [{ name: 'Private' }] }],
      testimonials: [{ student_id: 'hidden', student: null, review: 'Private' }],
      articles: [
        {
          state: 'archived',
          slug: 'admission-2025-2026',
          category: { name: 'Archives' },
          article_attachments: [],
        },
      ],
    }),
  );
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), { provide: PUBLIC_CONTENT, useValue: site }],
  });
  const router = await RouterTestingHarness.create();
  for (const key of pageKeys) {
    await router.navigateByUrl(key === 'home' ? '/' : '/' + key);
    const page = router.routeNativeElement!;
    expect(TestBed.inject(Title).getTitle()).toBe('Title ' + key);
    expect(page.querySelector('h1')?.textContent).toContain('Heading ' + key);
    expect(page.textContent).not.toContain('Private');
    expect(
      page.querySelector(
        '.news-placeholder,.alumni-placeholder,isi-industry-partners,isi-bookcase',
      ),
    ).toBeNull();
  }
  await router.navigateByUrl('/actualites/admission-2025-2026');
  expect(router.routeNativeElement?.textContent).toContain('404');
});

it('keeps full article metadata, short headlines and next links in sync during navigation', async () => {
  const story = {
    category: { name: 'Conférence' },
    state: 'published',
    publish_at: '2024-02-01T00:00:00Z',
    article_attachments: [],
    body_html: '<p>Ouverture</p><h2>Programme</h2>',
  };
  const site = await publishedContent(
    fixture({
      site_pages: [
        { key: 'actualites', next_page_key: 'admission', next_heading: 'Après la lecture' },
        { key: 'admission' },
      ],
      site_sections: [{ key: 'news.list', details: { back: 'Retour', next: 'Lire ensuite' } }],
      articles: [
        { ...story, slug: 'second', title: 'Deuxième', position: 2 },
        {
          ...story,
          slug: 'expired',
          title: 'Masqué',
          position: 1,
          archive_at: '2024-03-01T00:00:00Z',
        },
        { ...story, slug: 'first', title: 'Titre complet', headline: 'En bref', position: 0 },
      ],
    }),
  );
  TestBed.configureTestingModule({
    providers: [provideRouter(routes), { provide: PUBLIC_CONTENT, useValue: site }],
  });
  const router = await RouterTestingHarness.create('/actualites/first');
  expect(TestBed.inject(Title).getTitle()).toBe('Titre complet');
  expect(router.routeNativeElement?.querySelector('h1')?.textContent).toBe('En bref');
  expect(router.routeNativeElement?.querySelector('isi-article-body h2')?.textContent).toBe(
    'Programme',
  );
  expect(router.routeNativeElement?.querySelector('isi-next-page a')?.getAttribute('href')).toBe(
    '/actualites/second',
  );
  await router.navigateByUrl('/actualites/second');
  expect(TestBed.inject(Title).getTitle()).toBe('Deuxième');
  expect(router.routeNativeElement?.querySelector('isi-next-page a')?.getAttribute('href')).toBe(
    '/admission',
  );
});
