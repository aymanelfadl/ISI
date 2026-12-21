import {
  pageKeys,
  keyed,
  position,
  homePosition,
  sitePages,
  type Page,
  type Section,
  type SiteLink,
  type NotebookEntry,
  type ProgrammeItem,
  type ModuleLesson,
} from './editorial';
import type { SupabaseClient } from '@supabase/supabase-js';
import { sources, srcsets } from '../images.generated';
import { pageSources, type Scope } from './scopes';
import { readArticles } from './articles';
import { readRosters } from './rosters';
import { signMedia, type Asset } from './media';
import { admissionKeys, readSemesters, readTracks } from './curriculum';
import { createAlbum } from '../../features/promotions/data/album';

interface Teacher {
  short_name?: string | null;
  id: string;
  name: string;
  role: string;
  academic_title: string | null;
  speciality: string | null;
  coordinator: boolean;
}
interface Module {
  id: string;
  anchor: string | null;
  legacy_anchors: string[];
  name: string;
  semester_id: number;
  track_code: string | null;
  teacher_id: string | null;
  external_instructor: string | null;
  icon: string;
}
interface Employer {
  home_position: number | null;
  id: string;
  name: string;
  logo: Asset | null;
}
interface Review {
  student_id: string | null;
  byline_name: string | null;
  byline_year: number | null;
  position: number | null;
  home_position: number | null;
  featured: boolean;
  id: string;
  job_title: string | null;
  review: string;
  homepage: boolean;
  student: { name: string; promotion: { start_year: number } | null } | null;
  company: { name: string } | null;
}
interface Contact {
  footer_address: string | null;
  email: string;
  mobile: string | null;
  address: string | null;
  location_name: string | null;
  maps_url: string | null;
  maps_embed: string | null;
  itinerary_url: string | null;
  opening_hours: Partial<Record<'week' | 'friday' | 'weekend', string>>;
}

const imageRequired = [
  'site.faculty_logo',
  'site.master_logo',
  'site.footer_logo',
  'home.notebook',
  'home.faculty',
  'home.admission',
  'alumni.feature',
  'contact.campus',
];

export async function publishedContent(db: SupabaseClient, scope?: Scope, slug?: string) {
  // Keep independent sections available when one query fails.
  const failures = new Set<string>();
  async function isolate<T>(source: string, request: () => Promise<T[]>) {
    if (scope && !pageSources[scope].includes(source)) return [];
    try {
      return await request();
    } catch {
      failures.add(source);
      return [];
    }
  }
  async function rows<T>(table: string, columns = '*', order = 'id', tie = 'id') {
    const query = db.from(table).select(columns).order(order);
    if (order !== tie) query.order(tie);
    if (scope && table === 'site_sections') {
      const section =
        scope === 'enseignants'
          ? 'programme'
          : scope === 'article' || scope === 'actualites'
            ? 'news'
            : scope;
      query.or('key.like.site.*,key.eq.contact.campus,key.like.' + section + '.*');
    }
    if (scope === 'home' && table === 'modules') query.eq('semester_id', 3);
    if (scope === 'home' && table === 'teachers') query.eq('coordinator', true);
    if (scope === 'feed' && table === 'employers') query.not('home_position', 'is', null);
    if (scope === 'feed' && table === 'testimonials') query.eq('homepage', true);
    const { data, error } = await query.returns<T[]>();
    if (error) throw error;
    return data.filter((row) => (row as { published?: boolean }).published !== false);
  }
  const [
    articles,
    rosters,
    people,
    modules,
    faq,
    items,
    contacts,
    companies,
    reviews,
    semesters,
    tracks,
    pageRows,
    sectionRows,
    linkRows,
    entries,
    programmeItems,
    lessons,
  ] = await Promise.all([
    isolate('articles', () => readArticles(db, sources, scope, slug)),
    isolate('promotions', () => readRosters(db)),
    isolate('teachers', () => rows<Teacher>('teachers')),
    isolate('modules', () => rows<Module>('modules', '*', 'position')),
    isolate('admission_faq', () =>
      rows<{ question: string; answer: string; icon: string }>('admission_faq', '*', 'position'),
    ),
    isolate('admission_items', () =>
      rows<{ section: string; label: string; icon: string }>('admission_items', '*', 'position'),
    ),
    isolate('contact', () => rows<Contact>('contact')),
    isolate('employers', () =>
      rows<Employer>('employers', '*,logo:assets(id,path,name,alt_text)', 'name'),
    ),
    isolate('testimonials', () =>
      rows<Review>(
        'testimonials',
        '*,student:students(name,promotion:promotions(start_year)),company:employers(name)',
      ),
    ),
    isolate('semesters', () => readSemesters(db)),
    isolate('tracks', () => readTracks(db)),
    isolate('site_pages', () => rows<Page>('site_pages', '*', 'key', 'key')),
    isolate('site_sections', () =>
      rows<Section>('site_sections', '*,image:assets(id,path,name,alt_text)', 'key', 'key'),
    ),
    isolate('site_links', () => rows<SiteLink>('site_links', '*', 'key', 'key')),
    isolate('notebook_entries', () =>
      rows<NotebookEntry>(
        'notebook_entries',
        '*,portrait:assets(id,path,name,alt_text)',
        'position',
      ),
    ),
    isolate('programme_items', () => rows<ProgrammeItem>('programme_items', '*', 'position')),
    isolate('module_lessons', () =>
      rows<ModuleLesson>('module_lessons', '*', 'module_id', 'module_id'),
    ),
  ]);
  async function media(source: string, files: (Asset | null)[]) {
    try {
      return await signMedia(db, files, sources);
    } catch {
      failures.add(source);
      return () => '';
    }
  }
  const [logo, image, portrait] = await Promise.all([
    media(
      'employers',
      companies.map((c) => c.logo),
    ),
    media(
      'site_sections',
      sectionRows.map((r) => r.image),
    ),
    media(
      'notebook_entries',
      entries.map((r) => r.portrait),
    ),
  ]);
  const { pages, navigation, path } = sitePages(pageRows);
  const links = keyed(linkRows.filter((link) => /^https:\/\//.test(link.url)));
  const sections = keyed(
    sectionRows
      .filter((r) => {
        if (!imageRequired.includes(r.key) || image(r.image)) return true;
        failures.add('site_sections');
        return false;
      })
      .filter(
        (r) =>
          r.key !== 'home.faculty' || people.some((t) => t.coordinator && t.id === r.speaker_id),
      )
      .map((r) => ({
        ...r,
        details: r.details ?? {},
        image: image(r.image),
        srcset: srcsets[image(r.image)],
        alt: r.image?.alt_text ?? '',
        primary: path(r.primary_page_key),
        secondary: path(r.secondary_page_key),
      })),
  );
  const notebook = sections['home.notebook']
    ? entries
        .filter((r) => !!portrait(r.portrait))
        .sort(position)
        .map((r) => ({
          ...r,
          portrait: portrait(r.portrait),
          diagram: r.diagram_key,
          lines: r.quote_lines,
          source: r.source_url,
        }))
    : [];
  if (sections['home.notebook'] && entries.length !== notebook.length)
    failures.add('notebook_entries');
  const lessonByModule = new Map(lessons.map((l) => [l.module_id, l]));
  const teachers = people.map((t) => ({
    id: t.id,
    name: t.name,
    shortName: t.short_name,
    title: t.academic_title || t.role,
    speciality: t.speciality ?? '',
    coordinator: t.coordinator,
  }));
  const byId = new Map(teachers.map((t) => [t.id, t]));
  function courses(semester: number, track: string | null = null) {
    return modules
      .filter((m) => m.semester_id === semester && m.track_code === track)
      .map((m) => {
        const teacher = m.teacher_id ? byId.get(m.teacher_id) : undefined;
        return {
          name: m.name,
          id: m.id,
          anchor: m.anchor,
          legacy_anchors: m.legacy_anchors,
          lesson: lessonByModule.get(m.id),
          icon: m.icon,
          teacherId: teacher?.id,
          prof: teacher?.shortName ?? teacher?.name ?? m.external_instructor ?? '',
        };
      });
  }
  const semester = (id: number) => {
    const record = semesters.find((s) => s.id === id);
    return { ...record, name: record?.name ?? '', modules: courses(id) };
  };
  const third = semester(3);
  const options: {
    key: string;
    shortName: string;
    icon: string;
    modules: import('../course').Course[];
  }[] = tracks.map((t) => ({
    key: t.code,
    shortName: t.name,
    icon: t.icon,
    modules: courses(3, t.code),
  }));
  // Keep the original two-track database compatible until the GL migration runs.
  if (options.length === 2 && ['crs', 'sd'].every((key) => options.some((t) => t.key === key))) {
    options.push({
      key: 'gl',
      shortName: 'Génie Logiciel',
      icon: 'code-block',
      modules: [
        {
          id: 'gl-0',
          lesson: {
            module_id: 'gl-0',
            diagram_key: 'mobile',
            heading: 'Du geste à l’écran',
            definition:
              'Quand on touche le bouton +, l’application augmente le compteur de 1. L’écran affiche alors la nouvelle valeur.',
            labels: ['0', 'Appui sur +', 'n ← n + 1', '1'],
          },
          teacherId: teachers.find((teacher) => teacher.name === 'Pr. EL KASMI ALAOUI MOULAY SEDDIQ')?.id,
          name: 'Développement Mobile',
          prof: 'Pr. KASMI',
          icon: 'device-mobile',
        },
        {
          id: 'gl-1',
          lesson: {
            module_id: 'gl-1',
            diagram_key: 'artificialIntelligence',
            heading: 'Les couches d’une application',
            definition:
              'Le génie logiciel rassemble les méthodes et les outils utilisés pour concevoir, développer, tester et maintenir une application en équipe.',
            labels: ['Interface', 'Logique métier', 'Données'],
          },
          teacherId: teachers.find((teacher) => teacher.name === 'Pr. MADRANE NABIL')?.id,
          name: 'Techniques et outils pour la réalisation des logiciels',
          prof: 'Pr. MADRANE',
          icon: 'wrench',
        },
        {
          id: 'gl-2',
          lesson: {
            module_id: 'gl-2',
            diagram_key: 'modelling',
            heading: 'Du concept au modèle',
            definition:
              'Cette approche décrit un logiciel à l’aide de modèles qui servent à concevoir, vérifier et générer une partie de son code.',
            labels: ['« Un étudiant suit un cours. »', 'Étudiant', 'nom', 'Cours', 'titre', 'suit'],
          },
          teacherId: teachers.find((teacher) => teacher.name === 'Pr. BENABDELLAH CHAOUNI SAMIA')?.id,
          name: 'Ingénierie dirigée par les modèles',
          prof: 'Pr. BENABDELLAH',
          icon: 'blueprint',
        },
      ],
    });
  }
  const semesterModules = {
    s1: semester(1),
    s2: semester(2),
    s3: {
      ...third,
      commonModules: third.modules,
      options,
    },
    s4: semester(4),
  };
  const albums = rosters
    .filter((r) => r.published !== false)
    .map((r) => ({ ...r, students: r.students.filter((s) => s.published !== false) }))
    .filter((r) => r.students.length)
    .reverse()
    .map(createAlbum);
  const partners = companies.map((r) => ({
    id: r.id,
    name: r.name,
    logo: logo(r.logo),
    alt: r.logo?.alt_text || r.name,
    home_position: r.home_position,
  }));
  const alumni = reviews.sort(position).flatMap((r) => {
    const independent = r.student_id === null;
    const name = independent ? r.byline_name : r.student?.name;
    const promo = independent ? r.byline_year : r.student?.promotion?.start_year;
    if (!name || !promo) return [];
    return [
      {
        id: r.id,
        name,
        company: r.company?.name ?? '',
        promo,
        role: r.job_title ?? '',
        review: r.review,
        homepage: r.homepage,
        home_position: r.home_position,
        featured: r.featured,
      },
    ];
  });
  const now = Date.now();
  const news = articles
    .filter(
      (a) =>
        a.state === 'published' &&
        Date.parse(a.publish_at) <= now &&
        (!a.archive_at || Date.parse(a.archive_at) > now),
    )
    .sort((a, b) => Date.parse(b.publish_at) - Date.parse(a.publish_at) || position(a, b))
    .map((a) => {
      const date = new Date(a.display_date ? a.display_date + 'T12:00:00Z' : a.publish_at);
      const monthLabel = date.toLocaleDateString('fr-FR', {
        month: 'long',
        year: 'numeric',
        timeZone: 'UTC',
      });
      return {
        ...a,
        headline: a.headline || a.title,
        icon: a.icon || 'newspaper',
        srcset: srcsets[a.image],
        alt: a.cover?.alt_text ?? '',
        month: (a.display_date || a.publish_at).slice(0, 7),
        monthLabel,
        date:
          a.date_precision === 'month'
            ? monthLabel
            : date.toLocaleDateString('fr-FR', { timeZone: 'UTC' }),
      };
    });
  const c = contacts[0];
  const mobile = c?.mobile?.trim() ?? '';
  const whatsappNumber = mobile.replace(/\D/g, '').replace(/^00/, '').replace(/^0/, '212');
  return {
    failures,
    pages,
    navigation: navigation.length
      ? navigation
      : pageKeys.map((key) => ({
          path: key === 'home' ? '' : key,
          label: key === 'home' ? 'Accueil' : key,
          icon: 'arrow-right',
        })),
    sections,
    links,
    notebook,
    albums,
    teachers,
    programme: {
      semesterModules,
      facts: programmeItems.filter((i) => i.kind === 'fact').sort(position),
      careers: programmeItems.filter((i) => i.kind === 'career').sort(position),
    },
    contact: {
      email: c?.email ?? '',
      mobile,
      whatsappLink: whatsappNumber ? 'https://wa.me/' + whatsappNumber : '',
      address: c?.address ?? '',
      footerAddress: c?.footer_address ?? c?.address ?? '',
      locationName: c?.location_name ?? '',
      googleMapsLink: c?.maps_url ?? '',
      googleMapsEmbed: c?.maps_embed ?? '',
      itineraryLink: c?.itinerary_url ?? '',
      openingHours: { week: '', friday: '', weekend: '', ...c?.opening_hours },
    },
    admission: {
      faq: faq.map((f) => ({ q: f.question, a: f.answer, icon: f.icon })),
      sections: admissionKeys.map((key) => ({
        key,
        heading: sections['admission.' + key]?.heading,
        items: items
          .filter((r) => r.section === key)
          .map((r) => ({ label: r.label, icon: r.icon })),
      })),
    },
    partners,
    homePartners: partners.filter((r) => r.home_position != null).sort(homePosition),
    alumni,
    homeReviews: alumni.filter((r) => r.homepage).sort(homePosition),
    news,
    homeNews: news.filter((a) => a.homepage).sort(homePosition),
  };
}
