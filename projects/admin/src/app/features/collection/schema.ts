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
export const required = ['name', 'email', 'review', 'student_id'];
export const checks = ['published', 'homepage'];

export function packHours(values: Record<string, unknown>, previous: Record<string, string> = {}) {
  const hours = { ...previous };
  for (const k of ['week', 'friday', 'weekend']) {
    hours[k] = String(values[k] ?? '');
    delete values[k];
  }
  values['opening_hours'] = hours;
}
