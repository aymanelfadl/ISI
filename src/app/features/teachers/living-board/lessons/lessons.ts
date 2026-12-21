import type { Chalk, Lesson } from '../chalk';
import { routing, cloud, distributed, microservices, security } from './networks';
import { database, maths, neural, pixels, regression } from './data';
import {
  agents,
  layers,
  mobile,
  structures,
  fullStack,
  modelling,
  python,
  semanticWeb,
} from './software';

function steps(c: Chalk) {
  for (let i = 0; i < 3; i++) {
    const x = 50 + i * 290;
    c.box(x, 202, 220, 100);
    c.label(x + 110, 266, 32);
    if (i < 2) c.arrow(x + 226, 250, x + 282);
  }
}
const diagrams: Record<string, Lesson['draw']> = {
  steps,
  routing,
  cloud,
  distributed,
  regression,
  modelling,
  fullStack,
  semanticWeb,
  maths,
  neural,
  database,
  structures,
  security,
  pixels,
  artificialIntelligence: layers,
  mobile,
  microservices,
  python,
  agents,
};
export function lessonFor(course: import('@shared/course').Course): Lesson | undefined {
  const lesson = course.lesson;
  if (!lesson || !Object.hasOwn(diagrams, lesson.diagram_key)) return;
  return { ...lesson, moduleTitle: course.name, draw: diagrams[lesson.diagram_key] };
}
