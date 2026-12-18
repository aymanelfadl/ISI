import type { SupabaseClient } from '@supabase/supabase-js';
import { readArticles } from './articles';
import { readRosters } from './rosters';
import { signMedia, type Asset } from './media';
import { admissionSections, readSemesters, readTracks } from './curriculum';
import { createAlbum } from '../../features/promotions/data/album';

interface Teacher {
  id: string;
  name: string;
  role: string;
  academic_title: string | null;
  speciality: string | null;
  coordinator: boolean;
}
interface Module {
  name: string;
  semester_id: number;
  track_code: string | null;
  teacher_id: string | null;
  external_instructor: string | null;
  icon: string;
}
interface Employer {
  id: string;
  name: string;
  logo: Asset | null;
}
interface Review {
  id: string;
  job_title: string | null;
  review: string;
  homepage: boolean;
  student: { name: string; promotion: { start_year: number } | null } | null;
  company: { name: string } | null;
}
interface Contact {
  email: string;
  phone: string | null;
  mobile: string | null;
  address: string | null;
  location_name: string | null;
  maps_url: string | null;
  maps_embed: string | null;
  itinerary_url: string | null;
  opening_hours: Partial<Record<'week' | 'friday' | 'weekend', string>>;
}

export async function publishedContent(db: SupabaseClient) {
  // Keep independent sections available when one query fails.
  const failures = new Set<string>();
  async function isolate<T>(source: string, request: Promise<T[]>) {
    try {
      return await request;
    } catch {
      failures.add(source);
      return [];
    }
  }
  async function rows<T>(table: string, columns = '*', order = 'id') {
    const query = db.from(table).select(columns).order(order);
    if (order !== 'id') query.order('id');
    const { data, error } = await query.returns<T[]>();
    if (error) throw error;
    return data;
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
  ] = await Promise.all([
    isolate('articles', readArticles(db)),
    isolate('promotions', readRosters(db)),
    isolate('teachers', rows<Teacher>('teachers')),
    isolate('modules', rows<Module>('modules', '*', 'position')),
    isolate(
      'admission_faq',
      rows<{ question: string; answer: string }>('admission_faq', '*', 'position'),
    ),
    isolate(
      'admission_items',
      rows<{ section: string; label: string; icon: string }>('admission_items', '*', 'position'),
    ),
    isolate('contact', rows<Contact>('contact')),
    isolate('employers', rows<Employer>('employers', 'id,name,logo:assets(id,path,name)', 'name')),
    isolate(
      'testimonials',
      rows<Review>(
        'testimonials',
        'id,job_title,review,homepage,student:students(name,promotion:promotions(start_year)),company:employers(name)',
      ),
    ),
    isolate('semesters', readSemesters(db)),
    isolate('tracks', readTracks(db)),
  ]);
  const logo = await signMedia(
    db,
    companies.map((c) => c.logo),
  ).catch(() => {
    failures.add('employers');
    return () => '';
  });
  const teachers = people.map((t) => ({
    id: t.id,
    name: t.name,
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
          icon: m.icon,
          teacherId: teacher?.id,
          prof: teacher?.name ?? m.external_instructor ?? '',
        };
      });
  }
  const semester = (id: number) => ({
    name: semesters.find((s) => s.id === id)?.name ?? '',
    modules: courses(id),
  });
  const semesterModules = {
    s1: semester(1),
    s2: semester(2),
    s3: {
      name: semesters.find((s) => s.id === 3)?.name ?? '',
      commonModules: courses(3),
      options: tracks.map((t) => ({
        key: t.code,
        shortName: t.name,
        icon: t.icon,
        modules: courses(3, t.code),
      })),
    },
    s4: semester(4),
  };
  const albums = rosters
    .filter((r) => r.students.length)
    .reverse()
    .map(createAlbum);
  const c = contacts[0];
  return {
    failures,
    albums,
    teachers,
    programme: { semesterModules },
    contact: {
      email: c?.email ?? '',
      phone: c?.phone ?? '',
      mobile: c?.mobile ?? '',
      address: c?.address ?? '',
      locationName: c?.location_name ?? '',
      googleMapsLink: c?.maps_url ?? '',
      googleMapsEmbed: c?.maps_embed ?? '',
      itineraryLink: c?.itinerary_url ?? '',
      openingHours: { week: '', friday: '', weekend: '', ...c?.opening_hours },
    },
    admission: {
      faq: faq.map((f) => ({ q: f.question, a: f.answer })),
      sections: admissionSections.map((section) => ({
        heading: section.heading,
        items: items
          .filter((r) => r.section === section.key)
          .map((r) => ({ label: r.label, icon: r.icon })),
      })),
    },
    partners: companies.map((r) => ({ id: r.id, name: r.name, logo: logo(r.logo) })),
    alumni: reviews.flatMap((r) =>
      r.student
        ? [
            {
              id: r.id,
              name: r.student.name,
              company: r.company?.name ?? '',
              promo: r.student.promotion?.start_year,
              role: r.job_title ?? '',
              review: r.review,
              homepage: r.homepage,
            },
          ]
        : [],
    ),
    news: articles.map((a) => ({
      ...a,
      headline: a.title,
      icon: 'newspaper',
      month: a.publish_at.slice(0, 7),
      monthLabel: new Date(a.publish_at).toLocaleDateString('fr-FR', {
        month: 'long',
        year: 'numeric',
      }),
      date: new Date(a.publish_at).toLocaleDateString('fr-FR'),
    })),
  };
}
