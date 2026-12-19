import type { PublicContent } from '@shared/supabase/published';
import { teacherAnchor, type Course } from '@shared/course';
import { lessonFor } from './living-board/lessons/lessons';
export function teachingTeam(modules: Course[], teachers: PublicContent['teachers']) {
  return modules.flatMap((course) => {
    const person = teachers.find((t) => t.id === course.teacherId);
    if (!person) return [];
    const anchor = teacherAnchor(course);
    return [
      {
        ...person,
        icon: course.icon,
        anchor,
        matches: (fragment?: string | null) =>
          !!fragment && (fragment === anchor || !!course.legacy_anchors?.includes(fragment)),
        moduleTitle: course.name,
        lesson: lessonFor(course),
      },
    ];
  });
}

export type TeachingAssignment = ReturnType<typeof teachingTeam>[number];
