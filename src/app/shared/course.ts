export interface Course {
  id: string;
  anchor?: string | null;
  legacy_anchors?: string[];
  lesson?: import('./supabase/editorial').ModuleLesson;
  name: string;
  prof: string;
  icon: string;
  teacherId?: string;
}

// One professor can teach several courses, even within the same programme.
export function teacherAnchor(course: Course) {
  return course.anchor || 'module-' + course.id;
}
