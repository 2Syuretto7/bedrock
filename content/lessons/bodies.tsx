/**
 * Every lesson's page, by lesson id. Each is one page in one flow: an idea,
 * then the questions on it, then the next idea.
 */
import type { ComponentType } from "react";
import MeanOfAList from "./mean-of-a-list/body";
import NumDivision from "./num-division/body";
import NumEstimation from "./num-estimation/body";
import NumIntegers from "./num-integers/body";
import NumLaws from "./num-laws/body";
import NumPlaceValue from "./num-place-value/body";
import NumPrimes from "./num-primes/body";
import PyArithmetic from "./py-arithmetic/body";
import PyErrors from "./py-errors/body";
import PyFirstProgram from "./py-first-program/body";
import PyPrograms from "./py-programs/body";
import PyText from "./py-text/body";
import PyVariables from "./py-variables/body";

export const BODIES: Record<string, ComponentType> = {
  "mean-of-a-list": MeanOfAList,
  "num-division": NumDivision,
  "num-estimation": NumEstimation,
  "num-integers": NumIntegers,
  "num-laws": NumLaws,
  "num-place-value": NumPlaceValue,
  "num-primes": NumPrimes,
  "py-arithmetic": PyArithmetic,
  "py-errors": PyErrors,
  "py-first-program": PyFirstProgram,
  "py-programs": PyPrograms,
  "py-text": PyText,
  "py-variables": PyVariables,
};
