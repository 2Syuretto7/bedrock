import "server-only";
/**
 * Every lesson's answers, by lesson id. Server only: the marking action
 * reads them, and nothing here ever reaches the browser before the learner
 * solves the question.
 */
import type { LessonKey } from "@/content/types";
import { key as meanOfAList } from "./mean-of-a-list/key";
import { key as numDivision } from "./num-division/key";
import { key as numEstimation } from "./num-estimation/key";
import { key as numIntegers } from "./num-integers/key";
import { key as numLaws } from "./num-laws/key";
import { key as numPlaceValue } from "./num-place-value/key";
import { key as numPrimes } from "./num-primes/key";
import { key as pyArithmetic } from "./py-arithmetic/key";
import { key as pyErrors } from "./py-errors/key";
import { key as pyFirstProgram } from "./py-first-program/key";
import { key as pyPrograms } from "./py-programs/key";
import { key as pyText } from "./py-text/key";
import { key as pyVariables } from "./py-variables/key";

export const KEYS: Record<string, LessonKey> = {
  "mean-of-a-list": meanOfAList,
  "num-division": numDivision,
  "num-estimation": numEstimation,
  "num-integers": numIntegers,
  "num-laws": numLaws,
  "num-place-value": numPlaceValue,
  "num-primes": numPrimes,
  "py-arithmetic": pyArithmetic,
  "py-errors": pyErrors,
  "py-first-program": pyFirstProgram,
  "py-programs": pyPrograms,
  "py-text": pyText,
  "py-variables": pyVariables,
};
