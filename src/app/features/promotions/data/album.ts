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
export function createAlbum(group: {
  year: string;
  volume?: string | null;
  students: (Profile & { rosterName: string; photo?: Photo })[];
}) {
  const students: Student[] = group.students.map((student, index) => ({
    ...student,
    page: Math.floor(index / studentsPerPage),
  }));
  return {
    year: group.year,
    volume: group.volume ?? '',
    students,
    pageCount: Math.ceil(students.length / studentsPerPage),
    index: [...students].sort((a, b) => a.name.localeCompare(b.name, 'fr')),
  };
}

export type Album = ReturnType<typeof createAlbum>;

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
