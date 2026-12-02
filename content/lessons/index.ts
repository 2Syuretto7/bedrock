/**
 * Every written lesson's spec, by id. Specs hold no answers, so this is
 * safe anywhere, the browser included. Answers are in ./keys.ts, which is
 * server only; the pages themselves are in ./bodies.tsx.
 */
import type { LessonSpec } from "@/content/types";
import { lesson as meanOfAList } from "./mean-of-a-list/lesson";
import { lesson as numDivision } from "./num-division/lesson";
import { lesson as numEstimation } from "./num-estimation/lesson";
import { lesson as numIntegers } from "./num-integers/lesson";
import { lesson as numLaws } from "./num-laws/lesson";
import { lesson as numPlaceValue } from "./num-place-value/lesson";
import { lesson as numPrimes } from "./num-primes/lesson";
import { lesson as pyArithmetic } from "./py-arithmetic/lesson";
import { lesson as pyErrors } from "./py-errors/lesson";
import { lesson as pyFirstProgram } from "./py-first-program/lesson";
import { lesson as pyPrograms } from "./py-programs/lesson";
import { lesson as pyText } from "./py-text/lesson";
import { lesson as pyVariables } from "./py-variables/lesson";

const ALL: LessonSpec[] = [
  pyFirstProgram,
  numPlaceValue,
  pyArithmetic,
  numIntegers,
  pyVariables,
  numLaws,
  pyText,
  numDivision,
  pyErrors,
  numPrimes,
  pyPrograms,
  numEstimation,
  meanOfAList,
];

export const LESSONS: Record<string, LessonSpec> = Object.fromEntries(ALL.map((lesson) => [lesson.id, lesson]));

export function lessonSpec(id: string): LessonSpec | null {
  return Object.hasOwn(LESSONS, id) ? LESSONS[id] : null;
}
