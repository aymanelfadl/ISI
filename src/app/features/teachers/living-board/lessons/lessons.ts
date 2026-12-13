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

// Keys match the stable teacher IDs in public/mock-data/teachers.json.
export const lessons: Record<number, Lesson> = {
  16: cloud,
  1: distributed,
  2: regression,
  3: modelling,
  4: fullStack,
  5: semanticWeb,
  6: maths,
  7: neural,
  8: database,
  9: structures,
  10: security,
  11: pixels,
  12: artificialIntelligence,
  13: microservices,
  14: python,
  15: agents,
};
