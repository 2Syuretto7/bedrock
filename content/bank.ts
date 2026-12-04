import "server-only";
/**
 * Every question in the bank, by lesson: the questions written for each
 * lesson and the generators that make fresh ones. Server only, since every
 * question carries its answer.
 */
import type { BankTemplate } from "@/engine/learn/items";
import { questions as pyFirstProgramQuestions } from "./lessons/py-first-program/questions";
import { generators as pyFirstProgramGenerators } from "./lessons/py-first-program/generators";
import { questions as numPlaceValueQuestions } from "./lessons/num-place-value/questions";
import { generators as numPlaceValueGenerators } from "./lessons/num-place-value/generators";
import { questions as pyArithmeticQuestions } from "./lessons/py-arithmetic/questions";
import { generators as pyArithmeticGenerators } from "./lessons/py-arithmetic/generators";
import { questions as numIntegersQuestions } from "./lessons/num-integers/questions";
import { generators as numIntegersGenerators } from "./lessons/num-integers/generators";
import { questions as pyVariablesQuestions } from "./lessons/py-variables/questions";
import { generators as pyVariablesGenerators } from "./lessons/py-variables/generators";
import { questions as numLawsQuestions } from "./lessons/num-laws/questions";
import { generators as numLawsGenerators } from "./lessons/num-laws/generators";
import { questions as pyTextQuestions } from "./lessons/py-text/questions";
import { generators as pyTextGenerators } from "./lessons/py-text/generators";
import { questions as numDivisionQuestions } from "./lessons/num-division/questions";
import { generators as numDivisionGenerators } from "./lessons/num-division/generators";
import { questions as pyErrorsQuestions } from "./lessons/py-errors/questions";
import { generators as pyErrorsGenerators } from "./lessons/py-errors/generators";
import { questions as numPrimesQuestions } from "./lessons/num-primes/questions";
import { generators as numPrimesGenerators } from "./lessons/num-primes/generators";
import { questions as pyProgramsQuestions } from "./lessons/py-programs/questions";
import { generators as pyProgramsGenerators } from "./lessons/py-programs/generators";
import { questions as numEstimationQuestions } from "./lessons/num-estimation/questions";
import { generators as numEstimationGenerators } from "./lessons/num-estimation/generators";
import { questions as pyBooleansQuestions } from "./lessons/py-booleans/questions";
import { generators as pyBooleansGenerators } from "./lessons/py-booleans/generators";
import { questions as numFractionsQuestions } from "./lessons/num-fractions/questions";
import { generators as numFractionsGenerators } from "./lessons/num-fractions/generators";
import { questions as pyFloatsQuestions } from "./lessons/py-floats/questions";
import { generators as pyFloatsGenerators } from "./lessons/py-floats/generators";
import { questions as numFractionArithmeticQuestions } from "./lessons/num-fraction-arithmetic/questions";
import { generators as numFractionArithmeticGenerators } from "./lessons/num-fraction-arithmetic/generators";
import { questions as pyIndexingQuestions } from "./lessons/py-indexing/questions";
import { generators as pyIndexingGenerators } from "./lessons/py-indexing/generators";
import { questions as numDecimalsQuestions } from "./lessons/num-decimals/questions";
import { generators as numDecimalsGenerators } from "./lessons/num-decimals/generators";
import { questions as pyMethodsQuestions } from "./lessons/py-methods/questions";
import { generators as pyMethodsGenerators } from "./lessons/py-methods/generators";
import { questions as numRatiosQuestions } from "./lessons/num-ratios/questions";
import { generators as numRatiosGenerators } from "./lessons/num-ratios/generators";
import { questions as pyTypesQuestions } from "./lessons/py-types/questions";
import { generators as pyTypesGenerators } from "./lessons/py-types/generators";
import { questions as numPercentagesQuestions } from "./lessons/num-percentages/questions";
import { generators as numPercentagesGenerators } from "./lessons/num-percentages/generators";
import { questions as pyIfQuestions } from "./lessons/py-if/questions";
import { generators as pyIfGenerators } from "./lessons/py-if/generators";
import { questions as pyWhileQuestions } from "./lessons/py-while/questions";
import { generators as pyWhileGenerators } from "./lessons/py-while/generators";
import { questions as pyForQuestions } from "./lessons/py-for/questions";
import { generators as pyForGenerators } from "./lessons/py-for/generators";
import { questions as pyLoopControlQuestions } from "./lessons/py-loop-control/questions";
import { generators as pyLoopControlGenerators } from "./lessons/py-loop-control/generators";
import { questions as pyNestedLoopsQuestions } from "./lessons/py-nested-loops/questions";
import { generators as pyNestedLoopsGenerators } from "./lessons/py-nested-loops/generators";
import { questions as algExpressionsQuestions } from "./lessons/alg-expressions/questions";
import { generators as algExpressionsGenerators } from "./lessons/alg-expressions/generators";
import { questions as algBracketsQuestions } from "./lessons/alg-brackets/questions";
import { generators as algBracketsGenerators } from "./lessons/alg-brackets/generators";
import { questions as algEquationsQuestions } from "./lessons/alg-equations/questions";
import { generators as algEquationsGenerators } from "./lessons/alg-equations/generators";
import { questions as algFormulasQuestions } from "./lessons/alg-formulas/questions";
import { generators as algFormulasGenerators } from "./lessons/alg-formulas/generators";
import { questions as algSimultaneousQuestions } from "./lessons/alg-simultaneous/questions";
import { generators as algSimultaneousGenerators } from "./lessons/alg-simultaneous/generators";
import { questions as meanOfAListQuestions } from "./lessons/mean-of-a-list/questions";
import { generators as meanOfAListGenerators } from "./lessons/mean-of-a-list/generators";

/** Each lesson's bank, by lesson id, written questions first. */
export const BANKS: Record<string, BankTemplate[]> = {
  "py-first-program": [...pyFirstProgramQuestions, ...pyFirstProgramGenerators],
  "num-place-value": [...numPlaceValueQuestions, ...numPlaceValueGenerators],
  "py-arithmetic": [...pyArithmeticQuestions, ...pyArithmeticGenerators],
  "num-integers": [...numIntegersQuestions, ...numIntegersGenerators],
  "py-variables": [...pyVariablesQuestions, ...pyVariablesGenerators],
  "num-laws": [...numLawsQuestions, ...numLawsGenerators],
  "py-text": [...pyTextQuestions, ...pyTextGenerators],
  "num-division": [...numDivisionQuestions, ...numDivisionGenerators],
  "py-errors": [...pyErrorsQuestions, ...pyErrorsGenerators],
  "num-primes": [...numPrimesQuestions, ...numPrimesGenerators],
  "py-programs": [...pyProgramsQuestions, ...pyProgramsGenerators],
  "num-estimation": [...numEstimationQuestions, ...numEstimationGenerators],
  "py-booleans": [...pyBooleansQuestions, ...pyBooleansGenerators],
  "num-fractions": [...numFractionsQuestions, ...numFractionsGenerators],
  "py-floats": [...pyFloatsQuestions, ...pyFloatsGenerators],
  "num-fraction-arithmetic": [...numFractionArithmeticQuestions, ...numFractionArithmeticGenerators],
  "py-indexing": [...pyIndexingQuestions, ...pyIndexingGenerators],
  "num-decimals": [...numDecimalsQuestions, ...numDecimalsGenerators],
  "py-methods": [...pyMethodsQuestions, ...pyMethodsGenerators],
  "num-ratios": [...numRatiosQuestions, ...numRatiosGenerators],
  "py-types": [...pyTypesQuestions, ...pyTypesGenerators],
  "num-percentages": [...numPercentagesQuestions, ...numPercentagesGenerators],
  "py-if": [...pyIfQuestions, ...pyIfGenerators],
  "py-while": [...pyWhileQuestions, ...pyWhileGenerators],
  "py-for": [...pyForQuestions, ...pyForGenerators],
  "py-loop-control": [...pyLoopControlQuestions, ...pyLoopControlGenerators],
  "py-nested-loops": [...pyNestedLoopsQuestions, ...pyNestedLoopsGenerators],
  "alg-expressions": [...algExpressionsQuestions, ...algExpressionsGenerators],
  "alg-brackets": [...algBracketsQuestions, ...algBracketsGenerators],
  "alg-equations": [...algEquationsQuestions, ...algEquationsGenerators],
  "alg-formulas": [...algFormulasQuestions, ...algFormulasGenerators],
  "alg-simultaneous": [...algSimultaneousQuestions, ...algSimultaneousGenerators],
  "mean-of-a-list": [...meanOfAListQuestions, ...meanOfAListGenerators],
};

export const BANK: BankTemplate[] = Object.values(BANKS).flat();

const byId = new Map(BANK.map((t) => [t.id, t]));

/** A template by id, or null. */
export function bankTemplate(id: string): BankTemplate | null {
  return byId.get(id) ?? null;
}

/** Every template, by the idea it practises. */
export function bankByConcept(): Map<string, BankTemplate[]> {
  const out = new Map<string, BankTemplate[]>();
  for (const t of BANK) out.set(t.concept, [...(out.get(t.concept) ?? []), t]);
  return out;
}
