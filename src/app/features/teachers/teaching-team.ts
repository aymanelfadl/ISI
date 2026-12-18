import type { PublicContent } from '@shared/supabase/published';
import { teacherAnchor, type Course } from '@shared/course';
import { lessonFor } from './living-board/lessons/lessons';
import { routing } from './living-board/lessons/networks';
import type { Lesson } from './living-board/chalk';

function diagram(heading: string, definition: string, labels: string[]) {
  return {
    heading,
    definition,
    draw(c) {
      labels.forEach((label, i) => {
        const x = 50 + i * 290;
        c.box(x, 202, 220, 100);
        c.text(label, x + 110, 266, 32);
        if (i < labels.length - 1) c.arrow(x + 226, 250, x + 282);
      });
    },
  } satisfies Omit<Lesson, 'moduleTitle'>;
}

// Some teachers teach several modules, each with its own example.
const boards = new Map(
  Object.entries({
    'SDN & Réseaux de nouvelle génération': routing,
    'Méthodologie de recherche scientifique': diagram(
      'La démarche scientifique',
      'Formuler une hypothèse, concevoir une expérience et interpréter les résultats.',
      ['Hypothèse', 'Expérience', 'Résultats'],
    ),
    'Administration avancée des bases de données': diagram(
      'La restauration des données',
      'Administrer une base implique de sauvegarder les données et de vérifier leur restauration.',
      ['Base', 'Sauvegarde', 'Restauration'],
    ),
    'Traitement des données massives (Big Data)': diagram(
      'Le traitement distribué',
      'Les données sont réparties entre plusieurs machines avant de regrouper les résultats.',
      ['Données', 'Partitions', 'Résultat'],
    ),
    'Ethical Hacking': diagram(
      'Un audit autorisé',
      'Un audit de sécurité évalue les risques dans un périmètre autorisé et propose des corrections.',
      ['Périmètre', 'Évaluation', 'Rapport'],
    ),
    'Virtualisation des systèmes & Cloud': diagram(
      'La virtualisation',
      'Un hyperviseur partage les ressources physiques entre plusieurs machines virtuelles.',
      ['Serveur', 'Hyperviseur', 'Machines'],
    ),
    'Ingénierie des ontologies': diagram(
      'Les relations entre concepts',
      'Une ontologie décrit les concepts d’un domaine et les relations qui les relient.',
      ['Étudiant', 'suit', 'Module'],
    ),
  }),
);

export function teachingTeam(modules: Course[], teachers: PublicContent['teachers']) {
  return modules.flatMap((course) => {
    const person = teachers.find((t) => t.id === course.teacherId);
    if (!person) return [];
    return [
      {
        ...person,
        icon: course.icon,
        anchor: teacherAnchor(course),
        lesson: {
          ...(boards.get(course.name) ??
            lessonFor(course.name) ??
            diagram(course.name, person.speciality, [person.name])),
          moduleTitle: course.name,
        },
      },
    ];
  });
}

export type TeachingAssignment = ReturnType<typeof teachingTeam>[number];
