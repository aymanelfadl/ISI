export const groups = [
  {
    title: 'Site et actualités',
    items: [
      { path: 'accueil', label: 'Accueil', icon: 'browser' },
      { path: 'site', label: 'Site', icon: 'globe' },
      { path: 'actualites', label: 'Actualités', icon: 'newspaper' },
    ],
  },
  {
    title: 'Formation',
    items: [
      { path: 'programme', label: 'Programme', icon: 'books' },
      { path: 'enseignants', label: 'Enseignants', icon: 'chalkboard-teacher' },
      { path: 'admission', label: 'Admissions', icon: 'clipboard-text' },
    ],
  },
  {
    title: 'Communauté',
    items: [
      { path: 'promotions', label: 'Promotions', icon: 'graduation-cap' },
      { path: 'alumni', label: 'Alumni', icon: 'users-three' },
      { path: 'contact', label: 'Contact', icon: 'envelope' },
    ],
  },
  {
    title: 'Ressources',
    items: [
      { path: 'medias', label: 'Médiathèque', icon: 'images' },
      { path: 'documents', label: 'Documents', icon: 'file-text' },
    ],
  },
] as const;
export const sections = groups.flatMap((group) => [...group.items]);
export type Section = (typeof sections)[number];
export type Key = Section['path'];
