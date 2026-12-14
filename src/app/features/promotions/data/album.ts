import promotions from '@mock/promotions.json';
import submissions from './profiles.json';
import photos from './photos.json';

interface Photo {
  src: string;
  position?: string;
}

interface Profile {
  name: string;
  quote?: string;
  linkedin?: string;
}

export interface Student extends Profile {
  rosterName: string;
  photo?: Photo;
  page: number;
}

export const studentsPerPage = 4;
const photosByYear: Record<string, Record<string, Photo>> = photos;
const profilesByYear: Record<string, Partial<Record<string, Profile>>> = {
  '2025–2027': submissions,
};

function createAlbum(group: (typeof promotions)[number]) {
  const profiles = profilesByYear[group.year] ?? {};
  // Keep the roster spelling searchable even when a student submits a different display name.
  const students: Student[] = group.students
    .map((rosterName) => ({
      rosterName,
      name: rosterName.toLowerCase().replace(/(^|[ -])\w/g, (start) => start.toUpperCase()),
      ...profiles[rosterName],
      photo: photosByYear[group.year]?.[rosterName],
    }))
    .sort((a, b) => Number(!!profiles[b.rosterName]) - Number(!!profiles[a.rosterName]))
    .map((student, index) => ({ ...student, page: Math.floor(index / studentsPerPage) }));

  return {
    year: group.year,
    volume: group.volume,
    students,
    pageCount: Math.ceil(students.length / studentsPerPage),
    index: [...students].sort((a, b) => a.name.localeCompare(b.name, 'fr')),
  };
}

export type Album = ReturnType<typeof createAlbum>;
export const albums = promotions.map(createAlbum).sort((a, b) => a.year.localeCompare(b.year));

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}|[\s-]/gu, '');

export function findStudents(album: Album, query: string) {
  const words = query.trim().split(/\s+/).map(normalize);
  return album.index.filter(({ name, rosterName }) =>
    words.every((word) => normalize(name).includes(word) || normalize(rosterName).includes(word)),
  );
}
