/**
 * Every lesson's page, by lesson id. Each is one page in one flow: an idea,
 * then the questions on it, then the next idea.
 */
import type { ComponentType } from "react";
import AlgBrackets from "./alg-brackets/body";
import AlgEquations from "./alg-equations/body";
import AlgExpressions from "./alg-expressions/body";
import AlgFormulas from "./alg-formulas/body";
import AlgSimultaneous from "./alg-simultaneous/body";
import MeanOfAList from "./mean-of-a-list/body";
import NumDecimals from "./num-decimals/body";
import NumDivision from "./num-division/body";
import NumEstimation from "./num-estimation/body";
import NumFractionArithmetic from "./num-fraction-arithmetic/body";
import NumFractions from "./num-fractions/body";
import NumIntegers from "./num-integers/body";
import NumLaws from "./num-laws/body";
import NumPercentages from "./num-percentages/body";
import NumPlaceValue from "./num-place-value/body";
import NumPrimes from "./num-primes/body";
import NumRatios from "./num-ratios/body";
import PyArithmetic from "./py-arithmetic/body";
import PyBooleans from "./py-booleans/body";
import PyErrors from "./py-errors/body";
import PyFirstProgram from "./py-first-program/body";
import PyFloats from "./py-floats/body";
import PyFor from "./py-for/body";
import PyIf from "./py-if/body";
import PyIndexing from "./py-indexing/body";
import PyLoopControl from "./py-loop-control/body";
import PyMethods from "./py-methods/body";
import PyNestedLoops from "./py-nested-loops/body";
import PyPrograms from "./py-programs/body";
import PyText from "./py-text/body";
import PyTypes from "./py-types/body";
import PyVariables from "./py-variables/body";
import PyWhile from "./py-while/body";

export const BODIES: Record<string, ComponentType> = {
  "alg-brackets": AlgBrackets,
  "alg-equations": AlgEquations,
  "alg-expressions": AlgExpressions,
  "alg-formulas": AlgFormulas,
  "alg-simultaneous": AlgSimultaneous,
  "mean-of-a-list": MeanOfAList,
  "num-decimals": NumDecimals,
  "num-division": NumDivision,
  "num-estimation": NumEstimation,
  "num-fraction-arithmetic": NumFractionArithmetic,
  "num-fractions": NumFractions,
  "num-integers": NumIntegers,
  "num-laws": NumLaws,
  "num-percentages": NumPercentages,
  "num-place-value": NumPlaceValue,
  "num-primes": NumPrimes,
  "num-ratios": NumRatios,
  "py-arithmetic": PyArithmetic,
  "py-booleans": PyBooleans,
  "py-errors": PyErrors,
  "py-first-program": PyFirstProgram,
  "py-floats": PyFloats,
  "py-for": PyFor,
  "py-if": PyIf,
  "py-indexing": PyIndexing,
  "py-loop-control": PyLoopControl,
  "py-methods": PyMethods,
  "py-nested-loops": PyNestedLoops,
  "py-programs": PyPrograms,
  "py-text": PyText,
  "py-types": PyTypes,
  "py-variables": PyVariables,
  "py-while": PyWhile,
};
