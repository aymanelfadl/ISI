export const panels: Record<string, string[]> = {
  contact: ['contact'],
  alumni: ['testimonials', 'employers'],
  medias: ['assets'],
  documents: ['assets'],
};
export const labels: Record<string, string> = {
  contact: 'Contact',
  testimonials: 'Témoignages',
  employers: 'Entreprises et partenaires',
  assets: 'Fichiers',
  name: 'Nom',
  published: 'Publié',
  email: 'E-mail',
  phone: 'Téléphone',
  mobile: 'Portable',
  address: 'Adresse',
  footer_address: 'Adresse courte du pied de page',
  position: 'Ordre sur la page Alumni',
  home_position: 'Ordre à l’accueil (0 = premier)',
  featured: 'Témoignage à la une sur Alumni',
  byline_name: 'Nom autorisé pour publication',
  byline_year: 'Année de promotion',
  location_name: 'Établissement',
  maps_url: 'Lien Google Maps',
  maps_embed: 'Carte intégrée',
  itinerary_url: 'Itinéraire',
  week: 'Semaine',
  friday: 'Vendredi',
  weekend: 'Week-end',
  student_id: 'Étudiant',
  employer_id: 'Entreprise',
  job_title: 'Poste',
  review: 'Témoignage',
  homepage: 'Afficher à l’accueil',
  logo_id: 'Logo',
  alt_text: 'Texte alternatif',
};
export const fields: Record<string, string[]> = {
  contact: [
    'email',
    'phone',
    'mobile',
    'address',
    'location_name',
    'maps_url',
    'maps_embed',
    'itinerary_url',
    'week',
    'friday',
    'weekend',
  ],
  testimonials: ['student_id', 'employer_id', 'job_title', 'review', 'homepage'],
  employers: ['name', 'logo_id'],
  assets: ['name', 'alt_text'],
};
export const relations: Record<string, string> = {
  student_id: 'students',
  employer_id: 'employers',
  logo_id: 'assets',
};
export const required = ['name', 'email', 'review', 'student_id', 'byline_name', 'byline_year'];
export const checks = ['published', 'homepage', 'featured'];
export const additionalFields: Record<string, string[]> = {
  contact: ['footer_address'],
  employers: ['home_position'],
  testimonials: ['byline_name', 'byline_year', 'position', 'home_position', 'featured'],
};
export function reviewStatus(row: Record<string, any>, students: Record<string, any>[]) {
  if (!row['published']) return 'Brouillon';
  if (!row['student_id']) return 'Publié · indépendant';
  const student = students.find((s) => s['id'] === row['student_id']);
  if (!student?.['published']) return 'Publié · masqué, étudiant privé';
  if (!student['promotion']?.published) return 'Publié · masqué, promotion privée';
  return 'Publié';
}

export function packHours(values: Record<string, unknown>, previous: Record<string, string> = {}) {
  const hours = { ...previous };
  for (const k of ['week', 'friday', 'weekend']) {
    hours[k] = String(values[k] ?? '');
    delete values[k];
  }
  values['opening_hours'] = hours;
}
