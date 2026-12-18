import type { Lesson } from '../chalk';
import { cloud, distributed, microservices, security } from './networks';
import { database, maths, neural, pixels, regression } from './data';
import {
  agents,
  artificialIntelligence,
  structures,
  fullStack,
  modelling,
  python,
  semanticWeb,
} from './software';

const examples: Lesson[] = [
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
  artificialIntelligence,
  microservices,
  python,
  agents,
];
export function lessonFor(name: string) {
  const normalize = (s: string) => s.toLowerCase().replaceAll('’', "'");
  return examples.find((example) => normalize(example.moduleTitle) === normalize(name));
}
