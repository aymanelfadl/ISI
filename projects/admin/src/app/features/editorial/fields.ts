import { editorialIcons } from './icons';

export const tabs = {
  accueil: [
    ['home', 'Rubriques'],
    ['notebook', 'Carnet'],
  ],
  site: [
    ['pages', 'Pages et navigation'],
    ['identity', 'Identité'],
    ['links', 'Liens externes'],
    ['copy', 'Textes et photos'],
    ['categories', 'Catégories'],
  ],
  'programme/contenu': [
    ['programme', 'Rubriques'],
    ['fact', 'Le master en bref'],
    ['career', 'Débouchés'],
    ['semesters', 'Semestres'],
    ['tracks', 'Parcours'],
    ['lessons', 'Leçons'],
  ],
} as const;

export type Area = keyof typeof tabs;
export type Tab = (typeof tabs)[Area][number][0];
export const tables: Record<Tab, string> = {
  home: 'site_sections',
  identity: 'site_sections',
  copy: 'site_sections',
  programme: 'site_sections',
  pages: 'site_pages',
  links: 'site_links',
  notebook: 'notebook_entries',
  fact: 'programme_items',
  career: 'programme_items',
  semesters: 'semesters',
  tracks: 'tracks',
  lessons: 'module_lessons',
  categories: 'news_categories',
};
export const ids: Record<string, string> = {
  site_sections: 'key',
  site_links: 'key',
  site_pages: 'key',
  tracks: 'code',
  module_lessons: 'module_id',
};
export const sectionGroups = {
  home: {
    'home.hero': 'Introduction',
    'home.notebook': 'Couverture du carnet',
    'home.programme': 'Présentation du programme',
    'home.faculty': 'Mot du coordonnateur',
    'home.news': 'Actualités',
    'home.reviews': 'Paroles d’alumni',
    'home.partners': 'Partenaires',
    'home.admission': 'Invitation aux admissions',
  },
  identity: {
    'site.identity': 'Établissement',
    'site.faculty_logo': 'Logo de la faculté',
    'site.master_logo': 'Logo du master',
    'site.footer_logo': 'Logo du pied de page',
  },
  programme: {
    'programme.facts': 'Informations clés',
    'programme.common': 'Modules communs',
    'programme.careers': 'Débouchés',
  },
  copy: {
    'admission.eligibility': 'Conditions d’accès',
    'admission.documents': 'Dossier',
    'admission.selection': 'Sélection',
    'admission.faq': 'Questions fréquentes',
    'news.list': 'Liste des actualités',
    'news.archive_notice': 'Avis de clôture',
    'alumni.feature': 'Photo des alumni',
    'promotions.shelf': 'Bibliothèque',
    'promotions.cover': 'Couverture des albums',
    'contact.campus': 'Campus',
    'contact.hours': 'Horaires',
  },
};
export const sections: Record<string, string> = Object.assign({}, ...Object.values(sectionGroups));
const details: Record<string, Record<string, string>> = {
  'site.identity': {
    faculty: 'Faculté',
    university: 'Université',
    faculty_short: 'Sigle de la faculté',
    university_short: 'Sigle de l’université',
    legal: 'Mentions légales',
    credit: 'Crédit',
  },
  'home.hero': { degree: 'Diplôme', discover: 'Lien de découverte' },
  'home.notebook': {
    invitation: 'Invitation',
    credits_label: 'Titre des crédits',
    credits_intro: 'Introduction des crédits',
  },
  'promotions.shelf': {
    emphasis: 'Fin du message en couleur',
    future_start_year: 'Année du prochain volume',
  },
  'promotions.cover': { volume_prefix: 'Préfixe du volume' },
  'contact.campus': {
    email: 'Libellé e-mail',
    phone: 'Libellé téléphone',
    address: 'Libellé adresse',
    directions: 'Itinéraire',
    map: 'Lien de la carte',
  },
  'contact.hours': { week: 'En semaine', friday: 'Vendredi', weekend: 'Week-end' },
  'news.list': { read: 'Lecture', next: 'Article suivant', back: 'Retour à la liste' },
};
export const diagrams: Record<string, [string, number]> = {
  steps: ['Trois étapes', 3],
  maths: ['Fonction', 4],
  regression: ['Régression', 4],
  neural: ['Réseau de neurones', 3],
  database: ['Base de données', 8],
  pixels: ['Pixels', 2],
  cloud: ['Cloud', 4],
  distributed: ['Systèmes répartis', 4],
  security: ['Chiffrement', 5],
  routing: ['Routage', 3],
  microservices: ['Microservices', 5],
  modelling: ['Modélisation', 6],
  fullStack: ['Web', 4],
  semanticWeb: ['Web sémantique', 6],
  structures: ['Structures', 5],
  python: ['Python', 4],
  artificialIntelligence: ['Trois couches', 3],
  mobile: ['Compteur mobile', 4],
  agents: ['Agents', 4],
};
export type Row = Record<string, any>;
export type Kind =
  | 'text'
  | 'long'
  | 'number'
  | 'url'
  | 'page'
  | 'image'
  | 'icon'
  | 'diagram'
  | 'language'
  | 'illustration'
  | 'lines';
export interface Field {
  name: string;
  label: string;
  kind: Kind;
  required: boolean;
}
const field = (name: string, label: string, kind: Kind = 'text', required = false): Field => ({
  name,
  label,
  kind,
  required,
});
const title = field('heading', 'Titre', 'text', true);
const name = field('name', 'Nom', 'text', true);
const icon = field('icon', 'Icône', 'icon', true);
const position = field('position', 'Position dans la liste', 'number', true);
const label = field('label', 'Libellé', 'text', true);
export const needsImage = (key: string) =>
  [
    'site.faculty_logo',
    'site.master_logo',
    'site.footer_logo',
    'home.notebook',
    'home.faculty',
    'home.admission',
    'contact.campus',
    'alumni.feature',
  ].includes(key);
const onlyImage = (key: string) => key.endsWith('_logo') || key === 'alumni.feature';

export function fieldsFor(tab: Tab, key: string): Field[] {
  switch (tab) {
    case 'pages':
      return [
        field('nav_label', 'Nom dans le menu', 'text', true),
        field('nav_icon', 'Icône du menu', 'icon', true),
        title,
        field('intro', 'Introduction', 'long'),
        field('browser_title', 'Titre de l’onglet', 'text', true),
        field('next_page_key', 'Page suivante', 'page'),
        field('next_heading', 'Titre du lien'),
        field('next_detail', 'Description du lien'),
      ];
    case 'links':
      return [
        label,
        field('short_label', 'Libellé court'),
        field('url', 'Adresse HTTPS', 'url', true),
      ];
    case 'notebook':
      return [
        name,
        field('caption', 'Légende', 'text', true),
        field('contribution', 'Contribution', 'text', true),
        field('language', 'Langue', 'language', true),
        field('signature', 'Signature', 'text', true),
        field('quote_lines', 'Citation · une ligne par ligne du carnet', 'lines', true),
        field('source_url', 'Source de la citation', 'url', true),
        field('credit', 'Crédit de la citation', 'text', true),
        field('portrait_id', 'Portrait', 'image', true),
        field('portrait_credit', 'Crédit du portrait', 'text', true),
        field('portrait_url', 'Source du portrait', 'url', true),
        field('license_label', 'Licence', 'text', true),
        field('license_url', 'Lien de la licence', 'url'),
        field('diagram_key', 'Illustration', 'illustration', true),
        position,
      ];
    case 'fact':
      return [label, field('value', 'Valeur', 'text', true), icon, position];
    case 'career':
      return [field('label', 'Métier', 'text', true), icon, position];
    case 'semesters':
      return [
        name,
        field('subtitle', 'Sous-titre partagé avec Enseignants'),
        field('description', 'Présentation du semestre', 'long'),
      ];
    case 'tracks':
      return [name, icon];
    case 'categories':
      return [name];
    case 'lessons':
      return [
        title,
        field('definition', 'Explication', 'long', true),
        field('diagram_key', 'Schéma', 'diagram', true),
        field('labels', 'Libellés du schéma · un par ligne', 'lines', true),
      ];
  }
  const list: Field[] = onlyImage(key) ? [] : [field('heading', 'Titre de la rubrique')];
  if (['home.hero', 'home.programme', 'home.reviews'].includes(key))
    list.push(field('eyebrow', 'Accroche'));
  if (
    [
      'home.hero',
      'home.notebook',
      'home.programme',
      'home.faculty',
      'home.admission',
      'programme.common',
      'promotions.shelf',
    ].includes(key)
  )
    list.push(field('body', key === 'home.faculty' ? 'Message du coordonnateur' : 'Texte', 'long'));
  for (const [k, v] of Object.entries(details[key] ?? {}))
    list.push(field('details.' + k, v, k === 'credits_intro' ? 'long' : 'text'));
  if (needsImage(key)) list.push(field('image_id', 'Image', 'image'));
  if (
    [
      'home.hero',
      'home.admission',
      'home.faculty',
      'home.programme',
      'home.news',
      'home.reviews',
      'news.archive_notice',
    ].includes(key)
  ) {
    list.push(
      field('primary_label', 'Texte du bouton'),
      field('primary_page_key', 'Destination', 'page'),
    );
    if (['home.hero', 'home.admission'].includes(key))
      list.push(
        field('secondary_label', 'Second bouton'),
        field('secondary_page_key', 'Seconde destination', 'page'),
      );
  }
  return list;
}

export function formValues(fields: Field[], row: Row): Row {
  return Object.fromEntries(
    fields.map((f) => {
      const val = f.name.startsWith('details.') ? row['details']?.[f.name.slice(8)] : row[f.name];
      return [f.name, f.kind === 'lines' ? (val?.join('\n') ?? '') : (val ?? null)];
    }),
  );
}

export function payload(fields: Field[], values: Row, row: Row): Row {
  const result: Row = {};
  for (const f of fields) {
    const raw = values[f.name];
    const v = typeof raw === 'string' ? raw.trim() || null : (raw ?? null);
    if (f.required && v === null) throw Error('Champ requis · ' + f.label);
    if (f.kind === 'icon' && v && !editorialIcons.includes(v))
      throw Error('Choisissez une icône disponible.');
    if (f.name === 'details.future_start_year' && v && !/^[1-9]\d{3}$/.test(v))
      throw Error('Indiquez une année à quatre chiffres.');
    if (f.kind === 'url' && v && !/^https:\/\/[^\s/]+(\/[^\s]*)?$/.test(v))
      throw Error('Utilisez une adresse HTTPS valide.');
    if (f.kind === 'number' && (!Number.isInteger(v) || v < 0))
      throw Error('La position doit être un entier positif ou nul.');
    if (f.name.startsWith('details.')) {
      const detail = (result['details'] ??= { ...row['details'] });
      if (v === null) delete detail[f.name.slice(8)];
      else detail[f.name.slice(8)] = v;
    } else
      result[f.name] =
        f.kind === 'lines'
          ? v
              .split(/\r?\n/)
              .map((x: string) => x.trim())
              .filter(Boolean)
          : v;
  }
  if (result['labels'] && result['labels'].length !== diagrams[result['diagram_key']]?.[1])
    throw Error('Vérifiez le nombre de libellés du schéma.');
  if (
    result['next_page_key'] &&
    (!result['next_heading'] || result['next_page_key'] === row['key'])
  )
    throw Error('Choisissez une autre page et renseignez le titre du lien.');
  for (const action of ['primary', 'secondary'])
    if (!!result[action + '_label'] !== !!result[action + '_page_key'])
      throw Error('Chaque bouton doit avoir un libellé et une destination.');
  if (
    row['key'] === 'home.faculty' &&
    result['primary_page_key'] &&
    result['primary_page_key'] !== 'enseignants'
  )
    throw Error('Le bouton du coordonnateur doit mener à la page Enseignants.');
  return result;
}
