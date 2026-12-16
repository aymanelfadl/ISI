import teachers from '@mock/teachers.json';

import news from '@mock/news.json';

import alumni from '@mock/alumni.json';
import admission from '@mock/admission.json';
import contact from '@mock/contact.json';
import type { Key } from '../navigation';

export interface Entry {
  teacherId?: number;
  title: string;
  detail: string;
  group?: string;
  image?: string;
  draft?: boolean;
}
export const initial: Record<
  Exclude<Key, 'actualites' | 'promotions' | 'programme'> | 'historique',
  Entry[]
> = {
  enseignants: teachers.map((t) => ({
    teacherId: t.id,
    title: t.name,
    detail: t.speciality,
    group: t.coordinator ? 'Coordination' : t.role,
  })),
  admission: [
    ...admission.sections.map((s) => ({
      title: s.heading,
      group: 'Candidature',
      detail: s.items.map((i) => i.label).join('\n'),
    })),
    ...admission.faq.map((f) => ({ title: f.q, detail: f.a, group: 'FAQ' })),
  ],
  alumni: alumni.map((a) => ({ title: a.name, detail: a.review, group: a.company })),
  contact: [
    { title: 'E-mail', detail: contact.email },
    { title: 'Téléphone', detail: [contact.phone, contact.mobile].join(' · ') },
    { title: 'Adresse', detail: contact.address },
  ],
  medias: [
    { title: 'Campus', image: '/assets/images/campus-aerial.jpg', detail: 'Vue aérienne' },
    ...news.map((n) => ({ title: n.category, image: n.image, detail: n.title })),
  ],
  documents: [],
  historique: [],
};
