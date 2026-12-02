import "server-only";
/**
 * Every lesson's review templates, by lesson id: the generators that make
 * fresh spaced-repetition questions on the ideas each lesson teaches. Server
 * only, because each generated question carries its answer.
 */
import type { ReviewTemplate } from "@/engine/review/types";
import { review as numDecimals } from "./num-decimals/review";
import { review as numDivision } from "./num-division/review";
import { review as numEstimation } from "./num-estimation/review";
import { review as numFractionArithmetic } from "./num-fraction-arithmetic/review";
import { review as numFractions } from "./num-fractions/review";
import { review as numIntegers } from "./num-integers/review";
import { review as numLaws } from "./num-laws/review";
import { review as numPercentages } from "./num-percentages/review";
import { review as numPlaceValue } from "./num-place-value/review";
import { review as numPrimes } from "./num-primes/review";
import { review as numRatios } from "./num-ratios/review";
import { review as pyArithmetic } from "./py-arithmetic/review";
import { review as pyBooleans } from "./py-booleans/review";
import { review as pyErrors } from "./py-errors/review";
import { review as pyFirstProgram } from "./py-first-program/review";
import { review as pyFloats } from "./py-floats/review";
import { review as pyIndexing } from "./py-indexing/review";
import { review as pyMethods } from "./py-methods/review";
import { review as pyPrograms } from "./py-programs/review";
import { review as pyText } from "./py-text/review";
import { review as pyTypes } from "./py-types/review";
import { review as pyVariables } from "./py-variables/review";

export const REVIEWS: Record<string, ReviewTemplate[]> = {
  "num-decimals": numDecimals,
  "num-division": numDivision,
  "num-estimation": numEstimation,
  "num-fraction-arithmetic": numFractionArithmetic,
  "num-fractions": numFractions,
  "num-integers": numIntegers,
  "num-laws": numLaws,
  "num-percentages": numPercentages,
  "num-place-value": numPlaceValue,
  "num-primes": numPrimes,
  "num-ratios": numRatios,
  "py-arithmetic": pyArithmetic,
  "py-booleans": pyBooleans,
  "py-errors": pyErrors,
  "py-first-program": pyFirstProgram,
  "py-floats": pyFloats,
  "py-indexing": pyIndexing,
  "py-methods": pyMethods,
  "py-programs": pyPrograms,
  "py-text": pyText,
  "py-types": pyTypes,
  "py-variables": pyVariables,
};
