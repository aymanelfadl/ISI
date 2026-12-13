export interface Course {
  name: string;
  prof: string;
  icon: string;
  teacherId?: number;
}

// One professor can teach several courses, even within the same programme.
export function teacherAnchor(course: Course) {
  const module = course.name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .match(/[a-z0-9]+/g)
    ?.join('-');
  return `enseignant-${course.teacherId}-${module}`;
}
