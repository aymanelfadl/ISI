export const navigation = [
  { path: '', label: 'Accueil', icon: 'house' },
  { path: 'programme', label: 'Programme', icon: 'books' },
  { path: 'admission', label: 'Admission', icon: 'clipboard-text' },
  { path: 'enseignants', label: 'Enseignants', icon: 'chalkboard-teacher' },
  { path: 'promotions', label: 'Promotions', icon: 'users-three' },
  { path: 'actualites', label: 'Actualités', icon: 'newspaper' },
  { path: 'alumni', label: 'Alumni', icon: 'graduation-cap' },
  { path: 'contact', label: 'Contact', icon: 'envelope' },
];
export const siteFixture = {
  navigation,
  failures: new Set(),
  contact: { phone: '', itineraryLink: '' },
  links: { student_portal: { label: 'Portail', url: 'https://example.org/' } },
  pages: {},
  sections: {
    'site.identity': {
      heading: 'Master ISI',
      details: {
        faculty: 'Faculté des Sciences Aïn Chock',
        university: 'Université Hassan II de Casablanca',
      },
    },
    'site.master_logo': { image: 'assets/images/logo-isi.png', alt: 'Master ISI' },
    'site.faculty_logo': {
      image: 'assets/images/logo-fsac.png',
      alt: 'Université Hassan II, FSAC',
    },
  },
};
