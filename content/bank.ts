import "server-only";
/**
 * Every question in the bank, by lesson: the questions written for each
 * lesson and the generators that make fresh ones. Server only, since every
 * question carries its answer.
 */
import { asksWhatItPrints, type BankTemplate } from "@/engine/learn/items";
import { seeded } from "@/engine/review/random";
import { readingTemplates } from "./reading";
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
import { questions as algInequalitiesQuestions } from "./lessons/alg-inequalities/questions";
import { generators as algInequalitiesGenerators } from "./lessons/alg-inequalities/generators";
import { questions as algSimultaneousQuestions } from "./lessons/alg-simultaneous/questions";
import { generators as algSimultaneousGenerators } from "./lessons/alg-simultaneous/generators";
import { questions as pyDefQuestions } from "./lessons/py-def/questions";
import { generators as pyDefGenerators } from "./lessons/py-def/generators";
import { questions as pyReturnQuestions } from "./lessons/py-return/questions";
import { generators as pyReturnGenerators } from "./lessons/py-return/generators";
import { questions as pyScopeQuestions } from "./lessons/py-scope/questions";
import { generators as pyScopeGenerators } from "./lessons/py-scope/generators";
import { questions as pyRecursionQuestions } from "./lessons/py-recursion/questions";
import { generators as pyRecursionGenerators } from "./lessons/py-recursion/generators";
import { questions as fnFunctionsQuestions } from "./lessons/fn-functions/questions";
import { generators as fnFunctionsGenerators } from "./lessons/fn-functions/generators";
import { questions as fnLinearQuestions } from "./lessons/fn-linear/questions";
import { generators as fnLinearGenerators } from "./lessons/fn-linear/generators";
import { questions as fnQuadraticsQuestions } from "./lessons/fn-quadratics/questions";
import { generators as fnQuadraticsGenerators } from "./lessons/fn-quadratics/generators";
import { questions as fnPolynomialsQuestions } from "./lessons/fn-polynomials/questions";
import { generators as fnPolynomialsGenerators } from "./lessons/fn-polynomials/generators";
import { questions as fnCompositionQuestions } from "./lessons/fn-composition/questions";
import { generators as fnCompositionGenerators } from "./lessons/fn-composition/generators";
import { questions as fnTransformationsQuestions } from "./lessons/fn-transformations/questions";
import { generators as fnTransformationsGenerators } from "./lessons/fn-transformations/generators";
import { questions as meanOfAListQuestions } from "./lessons/mean-of-a-list/questions";
import { generators as meanOfAListGenerators } from "./lessons/mean-of-a-list/generators";
import { questions as statsEstimatorsQuestions } from "./lessons/stats-estimators/questions";
import { generators as statsEstimatorsGenerators } from "./lessons/stats-estimators/generators";
import { questions as statsMleQuestions } from "./lessons/stats-mle/questions";
import { generators as statsMleGenerators } from "./lessons/stats-mle/generators";
import { questions as statsIntervalsQuestions } from "./lessons/stats-intervals/questions";
import { generators as statsIntervalsGenerators } from "./lessons/stats-intervals/generators";
import { questions as statsTestingQuestions } from "./lessons/stats-testing/questions";
import { generators as statsTestingGenerators } from "./lessons/stats-testing/generators";
import { questions as statsComparingQuestions } from "./lessons/stats-comparing/questions";
import { generators as statsComparingGenerators } from "./lessons/stats-comparing/generators";
import { questions as statsRegressionQuestions } from "./lessons/stats-regression/questions";
import { generators as statsRegressionGenerators } from "./lessons/stats-regression/generators";
import { questions as statsBayesianQuestions } from "./lessons/stats-bayesian/questions";
import { generators as statsBayesianGenerators } from "./lessons/stats-bayesian/generators";
import { questions as statsExperimentsQuestions } from "./lessons/stats-experiments/questions";
import { generators as statsExperimentsGenerators } from "./lessons/stats-experiments/generators";
import { questions as optConvexityQuestions } from "./lessons/opt-convexity/questions";
import { generators as optConvexityGenerators } from "./lessons/opt-convexity/generators";
import { questions as optGdAnalysisQuestions } from "./lessons/opt-gd-analysis/questions";
import { generators as optGdAnalysisGenerators } from "./lessons/opt-gd-analysis/generators";
import { questions as optMomentumQuestions } from "./lessons/opt-momentum/questions";
import { generators as optMomentumGenerators } from "./lessons/opt-momentum/generators";
import { questions as optSgdQuestions } from "./lessons/opt-sgd/questions";
import { generators as optSgdGenerators } from "./lessons/opt-sgd/generators";
import { questions as optAdaptiveQuestions } from "./lessons/opt-adaptive/questions";
import { generators as optAdaptiveGenerators } from "./lessons/opt-adaptive/generators";
import { questions as optNewtonQuestions } from "./lessons/opt-newton/questions";
import { generators as optNewtonGenerators } from "./lessons/opt-newton/generators";
import { questions as optDualityQuestions } from "./lessons/opt-duality/questions";
import { generators as optDualityGenerators } from "./lessons/opt-duality/generators";
import { questions as optRegularisationQuestions } from "./lessons/opt-regularisation/questions";
import { generators as optRegularisationGenerators } from "./lessons/opt-regularisation/generators";
import { questions as optNonconvexQuestions } from "./lessons/opt-nonconvex/questions";
import { generators as optNonconvexGenerators } from "./lessons/opt-nonconvex/generators";
import { questions as infoEntropyQuestions } from "./lessons/info-entropy/questions";
import { generators as infoEntropyGenerators } from "./lessons/info-entropy/generators";
import { questions as infoJointQuestions } from "./lessons/info-joint/questions";
import { generators as infoJointGenerators } from "./lessons/info-joint/generators";
import { questions as infoKlQuestions } from "./lessons/info-kl/questions";
import { generators as infoKlGenerators } from "./lessons/info-kl/generators";
import { questions as infoContinuousQuestions } from "./lessons/info-continuous/questions";
import { generators as infoContinuousGenerators } from "./lessons/info-continuous/generators";
import { questions as infoMutualQuestions } from "./lessons/info-mutual/questions";
import { generators as infoMutualGenerators } from "./lessons/info-mutual/generators";
import { questions as infoCodingQuestions } from "./lessons/info-coding/questions";
import { generators as infoCodingGenerators } from "./lessons/info-coding/generators";
import { questions as infoCompressionQuestions } from "./lessons/info-compression/questions";
import { generators as infoCompressionGenerators } from "./lessons/info-compression/generators";
import { questions as nmFloatingPointQuestions } from "./lessons/nm-floating-point/questions";
import { generators as nmFloatingPointGenerators } from "./lessons/nm-floating-point/generators";
import { questions as nmErrorQuestions } from "./lessons/nm-error/questions";
import { generators as nmErrorGenerators } from "./lessons/nm-error/generators";
import { questions as nmSummationQuestions } from "./lessons/nm-summation/questions";
import { generators as nmSummationGenerators } from "./lessons/nm-summation/generators";
import { questions as nmConditioningQuestions } from "./lessons/nm-conditioning/questions";
import { generators as nmConditioningGenerators } from "./lessons/nm-conditioning/generators";
import { questions as nmLowPrecisionQuestions } from "./lessons/nm-low-precision/questions";
import { generators as nmLowPrecisionGenerators } from "./lessons/nm-low-precision/generators";
import { questions as nmLinearSystemsQuestions } from "./lessons/nm-linear-systems/questions";
import { generators as nmLinearSystemsGenerators } from "./lessons/nm-linear-systems/generators";
import { questions as nmIterativeQuestions } from "./lessons/nm-iterative/questions";
import { generators as nmIterativeGenerators } from "./lessons/nm-iterative/generators";
import { questions as nmOdesQuestions } from "./lessons/nm-odes/questions";
import { generators as nmOdesGenerators } from "./lessons/nm-odes/generators";
import { questions as exLogEquationsQuestions } from "./lessons/ex-log-equations/questions";
import { generators as exLogEquationsGenerators } from "./lessons/ex-log-equations/generators";
import { questions as pyTuplesQuestions } from "./lessons/py-tuples/questions";
import { generators as pyTuplesGenerators } from "./lessons/py-tuples/generators";
import { questions as exLogarithmsQuestions } from "./lessons/ex-logarithms/questions";
import { generators as exLogarithmsGenerators } from "./lessons/ex-logarithms/generators";
import { questions as pyDictsQuestions } from "./lessons/py-dicts/questions";
import { generators as pyDictsGenerators } from "./lessons/py-dicts/generators";
import { questions as exGrowthQuestions } from "./lessons/ex-growth/questions";
import { generators as exGrowthGenerators } from "./lessons/ex-growth/generators";
import { questions as pyComprehensionsQuestions } from "./lessons/py-comprehensions/questions";
import { generators as pyComprehensionsGenerators } from "./lessons/py-comprehensions/generators";
import { questions as exRootsQuestions } from "./lessons/ex-roots/questions";
import { generators as exRootsGenerators } from "./lessons/ex-roots/generators";
import { questions as pyMutationQuestions } from "./lessons/py-mutation/questions";
import { generators as pyMutationGenerators } from "./lessons/py-mutation/generators";
import { questions as exPowersQuestions } from "./lessons/ex-powers/questions";
import { generators as exPowersGenerators } from "./lessons/ex-powers/generators";
import { questions as pyListsQuestions } from "./lessons/py-lists/questions";
import { generators as pyListsGenerators } from "./lessons/py-lists/generators";
import { questions as pyFilesQuestions } from "./lessons/py-files/questions";
import { generators as pyFilesGenerators } from "./lessons/py-files/generators";
import { questions as pyTryQuestions } from "./lessons/py-try/questions";
import { generators as pyTryGenerators } from "./lessons/py-try/generators";
import { questions as pyRaiseQuestions } from "./lessons/py-raise/questions";
import { generators as pyRaiseGenerators } from "./lessons/py-raise/generators";
import { questions as pyParsingQuestions } from "./lessons/py-parsing/questions";
import { generators as pyParsingGenerators } from "./lessons/py-parsing/generators";
import { questions as pyJsonQuestions } from "./lessons/py-json/questions";
import { generators as pyJsonGenerators } from "./lessons/py-json/generators";
import { questions as geoAnglesQuestions } from "./lessons/geo-angles/questions";
import { generators as geoAnglesGenerators } from "./lessons/geo-angles/generators";
import { questions as geoAreaQuestions } from "./lessons/geo-area/questions";
import { generators as geoAreaGenerators } from "./lessons/geo-area/generators";
import { questions as geoPythagorasQuestions } from "./lessons/geo-pythagoras/questions";
import { generators as geoPythagorasGenerators } from "./lessons/geo-pythagoras/generators";
import { questions as geoTrigQuestions } from "./lessons/geo-trig/questions";
import { generators as geoTrigGenerators } from "./lessons/geo-trig/generators";
import { questions as geoUnitCircleQuestions } from "./lessons/geo-unit-circle/questions";
import { generators as geoUnitCircleGenerators } from "./lessons/geo-unit-circle/generators";
import { questions as geoSimilarityQuestions } from "./lessons/geo-similarity/questions";
import { generators as geoSimilarityGenerators } from "./lessons/geo-similarity/generators";
import { questions as geoTrianglesQuestions } from "./lessons/geo-triangles/questions";
import { generators as geoTrianglesGenerators } from "./lessons/geo-triangles/generators";
import { questions as geoIdentitiesQuestions } from "./lessons/geo-identities/questions";
import { generators as geoIdentitiesGenerators } from "./lessons/geo-identities/generators";
import { questions as pyStateQuestions } from "./lessons/py-state/questions";
import { generators as pyStateGenerators } from "./lessons/py-state/generators";
import { questions as seqSequencesQuestions } from "./lessons/seq-sequences/questions";
import { generators as seqSequencesGenerators } from "./lessons/seq-sequences/generators";
import { questions as pyBoundariesQuestions } from "./lessons/py-boundaries/questions";
import { generators as pyBoundariesGenerators } from "./lessons/py-boundaries/generators";
import { questions as seqArithmeticQuestions } from "./lessons/seq-arithmetic/questions";
import { generators as seqArithmeticGenerators } from "./lessons/seq-arithmetic/generators";
import { questions as pyInspectQuestions } from "./lessons/py-inspect/questions";
import { generators as pyInspectGenerators } from "./lessons/py-inspect/generators";
import { questions as seqSigmaQuestions } from "./lessons/seq-sigma/questions";
import { generators as seqSigmaGenerators } from "./lessons/seq-sigma/generators";
import { questions as seqGeometricQuestions } from "./lessons/seq-geometric/questions";
import { generators as seqGeometricGenerators } from "./lessons/seq-geometric/generators";
import { questions as pySilentBugsQuestions } from "./lessons/py-silent-bugs/questions";
import { generators as pySilentBugsGenerators } from "./lessons/py-silent-bugs/generators";
import { questions as seqLimitsQuestions } from "./lessons/seq-limits/questions";
import { generators as seqLimitsGenerators } from "./lessons/seq-limits/generators";
import { questions as pyPytestQuestions } from "./lessons/py-pytest/questions";
import { generators as pyPytestGenerators } from "./lessons/py-pytest/generators";
import { questions as pyRaisesQuestions } from "./lessons/py-raises/questions";
import { generators as pyRaisesGenerators } from "./lessons/py-raises/generators";
import { questions as pyParametrizeQuestions } from "./lessons/py-parametrize/questions";
import { generators as pyParametrizeGenerators } from "./lessons/py-parametrize/generators";
import { questions as pyFixturesQuestions } from "./lessons/py-fixtures/questions";
import { generators as pyFixturesGenerators } from "./lessons/py-fixtures/generators";
import { questions as pyTddQuestions } from "./lessons/py-tdd/questions";
import { generators as pyTddGenerators } from "./lessons/py-tdd/generators";
import { questions as cntProductQuestions } from "./lessons/cnt-product/questions";
import { generators as cntProductGenerators } from "./lessons/cnt-product/generators";
import { questions as cntArrangeQuestions } from "./lessons/cnt-arrange/questions";
import { generators as cntArrangeGenerators } from "./lessons/cnt-arrange/generators";
import { questions as cntChooseQuestions } from "./lessons/cnt-choose/questions";
import { generators as cntChooseGenerators } from "./lessons/cnt-choose/generators";
import { questions as probChanceQuestions } from "./lessons/prob-chance/questions";
import { generators as probChanceGenerators } from "./lessons/prob-chance/generators";
import { questions as probConditionalQuestions } from "./lessons/prob-conditional/questions";
import { generators as probConditionalGenerators } from "./lessons/prob-conditional/generators";
import { questions as probTrialsQuestions } from "./lessons/prob-trials/questions";
import { generators as probTrialsGenerators } from "./lessons/prob-trials/generators";
import { questions as probBayesQuestions } from "./lessons/prob-bayes/questions";
import { generators as probBayesGenerators } from "./lessons/prob-bayes/generators";
import { questions as pyShellQuestions } from "./lessons/py-shell/questions";
import { generators as pyShellGenerators } from "./lessons/py-shell/generators";
import { questions as pyPipesQuestions } from "./lessons/py-pipes/questions";
import { generators as pyPipesGenerators } from "./lessons/py-pipes/generators";
import { questions as pyCliQuestions } from "./lessons/py-cli/questions";
import { generators as pyCliGenerators } from "./lessons/py-cli/generators";
import { questions as pyGitQuestions } from "./lessons/py-git/questions";
import { generators as pyGitGenerators } from "./lessons/py-git/generators";
import { questions as pyBranchesQuestions } from "./lessons/py-branches/questions";
import { generators as pyBranchesGenerators } from "./lessons/py-branches/generators";
import { questions as pyRemotesQuestions } from "./lessons/py-remotes/questions";
import { generators as pyRemotesGenerators } from "./lessons/py-remotes/generators";
import { questions as logStatementsQuestions } from "./lessons/log-statements/questions";
import { generators as logStatementsGenerators } from "./lessons/log-statements/generators";
import { questions as logConditionalsQuestions } from "./lessons/log-conditionals/questions";
import { generators as logConditionalsGenerators } from "./lessons/log-conditionals/generators";
import { questions as logValidityQuestions } from "./lessons/log-validity/questions";
import { generators as logValidityGenerators } from "./lessons/log-validity/generators";
import { questions as logDeductionQuestions } from "./lessons/log-deduction/questions";
import { generators as logDeductionGenerators } from "./lessons/log-deduction/generators";
import { questions as logQuantifiersQuestions } from "./lessons/log-quantifiers/questions";
import { generators as logQuantifiersGenerators } from "./lessons/log-quantifiers/generators";
import { questions as logProofsQuestions } from "./lessons/log-proofs/questions";
import { generators as logProofsGenerators } from "./lessons/log-proofs/generators";
import { questions as pySetsQuestions } from "./lessons/py-sets/questions";
import { generators as pySetsGenerators } from "./lessons/py-sets/generators";
import { questions as dmSetsQuestions } from "./lessons/dm-sets/questions";
import { generators as dmSetsGenerators } from "./lessons/dm-sets/generators";
import { questions as pyFirstClassQuestions } from "./lessons/py-first-class/questions";
import { generators as pyFirstClassGenerators } from "./lessons/py-first-class/generators";
import { questions as dmFunctionsQuestions } from "./lessons/dm-functions/questions";
import { generators as dmFunctionsGenerators } from "./lessons/dm-functions/generators";
import { questions as dmRelationsQuestions } from "./lessons/dm-relations/questions";
import { generators as dmRelationsGenerators } from "./lessons/dm-relations/generators";
import { questions as dmCardinalityQuestions } from "./lessons/dm-cardinality/questions";
import { generators as dmCardinalityGenerators } from "./lessons/dm-cardinality/generators";
import { questions as pyClosuresQuestions } from "./lessons/py-closures/questions";
import { generators as pyClosuresGenerators } from "./lessons/py-closures/generators";
import { questions as pyDecoratorsQuestions } from "./lessons/py-decorators/questions";
import { generators as pyDecoratorsGenerators } from "./lessons/py-decorators/generators";
import { questions as dmInductionQuestions } from "./lessons/dm-induction/questions";
import { generators as dmInductionGenerators } from "./lessons/dm-induction/generators";
import { questions as dmRecurrencesQuestions } from "./lessons/dm-recurrences/questions";
import { generators as dmRecurrencesGenerators } from "./lessons/dm-recurrences/generators";
import { questions as dmBezoutQuestions } from "./lessons/dm-bezout/questions";
import { generators as dmBezoutGenerators } from "./lessons/dm-bezout/generators";
import { questions as pyClassesQuestions } from "./lessons/py-classes/questions";
import { generators as pyClassesGenerators } from "./lessons/py-classes/generators";
import { questions as pySpecialMethodsQuestions } from "./lessons/py-special-methods/questions";
import { generators as pySpecialMethodsGenerators } from "./lessons/py-special-methods/generators";
import { questions as pyInheritanceQuestions } from "./lessons/py-inheritance/questions";
import { generators as pyInheritanceGenerators } from "./lessons/py-inheritance/generators";
import { questions as dmCongruencesQuestions } from "./lessons/dm-congruences/questions";
import { generators as dmCongruencesGenerators } from "./lessons/dm-congruences/generators";
import { questions as pyGeneratorsQuestions } from "./lessons/py-generators/questions";
import { generators as pyGeneratorsGenerators } from "./lessons/py-generators/generators";
import { questions as pyContextManagersQuestions } from "./lessons/py-context-managers/questions";
import { generators as pyContextManagersGenerators } from "./lessons/py-context-managers/generators";
import { questions as pyTypingQuestions } from "./lessons/py-typing/questions";
import { generators as pyTypingGenerators } from "./lessons/py-typing/generators";
import { questions as pyPackagesQuestions } from "./lessons/py-packages/questions";
import { generators as pyPackagesGenerators } from "./lessons/py-packages/generators";
import { questions as dmGraphsQuestions } from "./lessons/dm-graphs/questions";
import { generators as dmGraphsGenerators } from "./lessons/dm-graphs/generators";
import { questions as dmTreesQuestions } from "./lessons/dm-trees/questions";
import { generators as dmTreesGenerators } from "./lessons/dm-trees/generators";
import { questions as dsComplexityQuestions } from "./lessons/ds-complexity/questions";
import { generators as dsComplexityGenerators } from "./lessons/ds-complexity/generators";
import { questions as calcLimitsQuestions } from "./lessons/calc-limits/questions";
import { generators as calcLimitsGenerators } from "./lessons/calc-limits/generators";
import { questions as calcContinuityQuestions } from "./lessons/calc-continuity/questions";
import { generators as calcContinuityGenerators } from "./lessons/calc-continuity/generators";
import { questions as dsBinarySearchQuestions } from "./lessons/ds-binary-search/questions";
import { generators as dsBinarySearchGenerators } from "./lessons/ds-binary-search/generators";
import { questions as calcDerivativesQuestions } from "./lessons/calc-derivatives/questions";
import { generators as calcDerivativesGenerators } from "./lessons/calc-derivatives/generators";
import { questions as calcRulesQuestions } from "./lessons/calc-rules/questions";
import { generators as calcRulesGenerators } from "./lessons/calc-rules/generators";
import { questions as dsSortingQuestions } from "./lessons/ds-sorting/questions";
import { generators as dsSortingGenerators } from "./lessons/ds-sorting/generators";
import { questions as dsQuicksortQuestions } from "./lessons/ds-quicksort/questions";
import { generators as dsQuicksortGenerators } from "./lessons/ds-quicksort/generators";
import { questions as dsRecurrencesQuestions } from "./lessons/ds-recurrences/questions";
import { generators as dsRecurrencesGenerators } from "./lessons/ds-recurrences/generators";
import { questions as dsLinkedListsQuestions } from "./lessons/ds-linked-lists/questions";
import { generators as dsLinkedListsGenerators } from "./lessons/ds-linked-lists/generators";
import { questions as dsHashTablesQuestions } from "./lessons/ds-hash-tables/questions";
import { generators as dsHashTablesGenerators } from "./lessons/ds-hash-tables/generators";
import { questions as calcChainRuleQuestions } from "./lessons/calc-chain-rule/questions";
import { generators as calcChainRuleGenerators } from "./lessons/calc-chain-rule/generators";
import { questions as calcMvtQuestions } from "./lessons/calc-mvt/questions";
import { generators as calcMvtGenerators } from "./lessons/calc-mvt/generators";
import { questions as dsHeapsQuestions } from "./lessons/ds-heaps/questions";
import { generators as dsHeapsGenerators } from "./lessons/ds-heaps/generators";
import { questions as dsTreesQuestions } from "./lessons/ds-trees/questions";
import { generators as dsTreesGenerators } from "./lessons/ds-trees/generators";
import { questions as calcExtremaQuestions } from "./lessons/calc-extrema/questions";
import { generators as calcExtremaGenerators } from "./lessons/calc-extrema/generators";
import { questions as calcApproximationQuestions } from "./lessons/calc-approximation/questions";
import { generators as calcApproximationGenerators } from "./lessons/calc-approximation/generators";
import { questions as calcTaylorQuestions } from "./lessons/calc-taylor/questions";
import { generators as calcTaylorGenerators } from "./lessons/calc-taylor/generators";
import { questions as calcGradientDescentQuestions } from "./lessons/calc-gradient-descent/questions";
import { generators as calcGradientDescentGenerators } from "./lessons/calc-gradient-descent/generators";
import { questions as dsGraphSearchQuestions } from "./lessons/ds-graph-search/questions";
import { generators as dsGraphSearchGenerators } from "./lessons/ds-graph-search/generators";
import { questions as dsWeightedGraphsQuestions } from "./lessons/ds-weighted-graphs/questions";
import { generators as dsWeightedGraphsGenerators } from "./lessons/ds-weighted-graphs/generators";
import { questions as dsGreedyQuestions } from "./lessons/ds-greedy/questions";
import { generators as dsGreedyGenerators } from "./lessons/ds-greedy/generators";
import { questions as dsDynamicProgrammingQuestions } from "./lessons/ds-dynamic-programming/questions";
import { generators as dsDynamicProgrammingGenerators } from "./lessons/ds-dynamic-programming/generators";
import { questions as dsDpTablesQuestions } from "./lessons/ds-dp-tables/questions";
import { generators as dsDpTablesGenerators } from "./lessons/ds-dp-tables/generators";
import { questions as dsBacktrackingQuestions } from "./lessons/ds-backtracking/questions";
import { generators as dsBacktrackingGenerators } from "./lessons/ds-backtracking/generators";
import { questions as calcIntegralsQuestions } from "./lessons/calc-integrals/questions";
import { generators as calcIntegralsGenerators } from "./lessons/calc-integrals/generators";
import { questions as calcFtcQuestions } from "./lessons/calc-ftc/questions";
import { generators as calcFtcGenerators } from "./lessons/calc-ftc/generators";
import { questions as calcTechniquesQuestions } from "./lessons/calc-techniques/questions";
import { generators as calcTechniquesGenerators } from "./lessons/calc-techniques/generators";
import { questions as calcSeriesQuestions } from "./lessons/calc-series/questions";
import { generators as calcSeriesGenerators } from "./lessons/calc-series/generators";
import { questions as sysBitsQuestions } from "./lessons/sys-bits/questions";
import { generators as sysBitsGenerators } from "./lessons/sys-bits/generators";
import { questions as sysIntegersQuestions } from "./lessons/sys-integers/questions";
import { generators as sysIntegersGenerators } from "./lessons/sys-integers/generators";
import { questions as sysBytesQuestions } from "./lessons/sys-bytes/questions";
import { generators as sysBytesGenerators } from "./lessons/sys-bytes/generators";
import { questions as sysBinaryFormatsQuestions } from "./lessons/sys-binary-formats/questions";
import { generators as sysBinaryFormatsGenerators } from "./lessons/sys-binary-formats/generators";
import { questions as sysCQuestions } from "./lessons/sys-c/questions";
import { generators as sysCGenerators } from "./lessons/sys-c/generators";
import { questions as sysPointersQuestions } from "./lessons/sys-pointers/questions";
import { generators as sysPointersGenerators } from "./lessons/sys-pointers/generators";
import { questions as sysStructsQuestions } from "./lessons/sys-structs/questions";
import { generators as sysStructsGenerators } from "./lessons/sys-structs/generators";
import { questions as sysMemoryQuestions } from "./lessons/sys-memory/questions";
import { generators as sysMemoryGenerators } from "./lessons/sys-memory/generators";
import { questions as sysMemoryBugsQuestions } from "./lessons/sys-memory-bugs/questions";
import { generators as sysMemoryBugsGenerators } from "./lessons/sys-memory-bugs/generators";
import { questions as sysCompilationQuestions } from "./lessons/sys-compilation/questions";
import { generators as sysCompilationGenerators } from "./lessons/sys-compilation/generators";
import { questions as sysVirtualMemoryQuestions } from "./lessons/sys-virtual-memory/questions";
import { generators as sysVirtualMemoryGenerators } from "./lessons/sys-virtual-memory/generators";
import { questions as sysFilesQuestions } from "./lessons/sys-files/questions";
import { generators as sysFilesGenerators } from "./lessons/sys-files/generators";
import { questions as sysEnvironmentQuestions } from "./lessons/sys-environment/questions";
import { generators as sysEnvironmentGenerators } from "./lessons/sys-environment/generators";
import { questions as sysProcessesQuestions } from "./lessons/sys-processes/questions";
import { generators as sysProcessesGenerators } from "./lessons/sys-processes/generators";
import { questions as laVectorsQuestions } from "./lessons/la-vectors/questions";
import { generators as laVectorsGenerators } from "./lessons/la-vectors/generators";
import { questions as laDotProductQuestions } from "./lessons/la-dot-product/questions";
import { generators as laDotProductGenerators } from "./lessons/la-dot-product/generators";
import { questions as laMatricesQuestions } from "./lessons/la-matrices/questions";
import { generators as laMatricesGenerators } from "./lessons/la-matrices/generators";
import { questions as laMatrixMultiplyQuestions } from "./lessons/la-matrix-multiply/questions";
import { generators as laMatrixMultiplyGenerators } from "./lessons/la-matrix-multiply/generators";
import { questions as laEliminationQuestions } from "./lessons/la-elimination/questions";
import { generators as laEliminationGenerators } from "./lessons/la-elimination/generators";
import { questions as laEliminationMatricesQuestions } from "./lessons/la-elimination-matrices/questions";
import { generators as laEliminationMatricesGenerators } from "./lessons/la-elimination-matrices/generators";
import { questions as laInversesQuestions } from "./lessons/la-inverses/questions";
import { generators as laInversesGenerators } from "./lessons/la-inverses/generators";
import { questions as laLuQuestions } from "./lessons/la-lu/questions";
import { generators as laLuGenerators } from "./lessons/la-lu/generators";
import { questions as laTransposeQuestions } from "./lessons/la-transpose/questions";
import { generators as laTransposeGenerators } from "./lessons/la-transpose/generators";
import { questions as laDeterminantsQuestions } from "./lessons/la-determinants/questions";
import { generators as laDeterminantsGenerators } from "./lessons/la-determinants/generators";
import { questions as cppBasicsQuestions } from "./lessons/cpp-basics/questions";
import { generators as cppBasicsGenerators } from "./lessons/cpp-basics/generators";
import { questions as cppRaiiQuestions } from "./lessons/cpp-raii/questions";
import { generators as cppRaiiGenerators } from "./lessons/cpp-raii/generators";
import { questions as cppMoveQuestions } from "./lessons/cpp-move/questions";
import { generators as cppMoveGenerators } from "./lessons/cpp-move/generators";
import { questions as cppTemplatesQuestions } from "./lessons/cpp-templates/questions";
import { generators as cppTemplatesGenerators } from "./lessons/cpp-templates/generators";
import { questions as cppLayoutQuestions } from "./lessons/cpp-layout/questions";
import { generators as cppLayoutGenerators } from "./lessons/cpp-layout/generators";
import { questions as cppOptimiserQuestions } from "./lessons/cpp-optimiser/questions";
import { generators as cppOptimiserGenerators } from "./lessons/cpp-optimiser/generators";
import { questions as cppUndefinedQuestions } from "./lessons/cpp-undefined/questions";
import { generators as cppUndefinedGenerators } from "./lessons/cpp-undefined/generators";
import { questions as cppBindingsQuestions } from "./lessons/cpp-bindings/questions";
import { generators as cppBindingsGenerators } from "./lessons/cpp-bindings/generators";
import { questions as cppBuildsQuestions } from "./lessons/cpp-builds/questions";
import { generators as cppBuildsGenerators } from "./lessons/cpp-builds/generators";
import { questions as testDoublesQuestions } from "./lessons/test-doubles/questions";
import { generators as testDoublesGenerators } from "./lessons/test-doubles/generators";
import { questions as testPropertiesQuestions } from "./lessons/test-properties/questions";
import { generators as testPropertiesGenerators } from "./lessons/test-properties/generators";
import { questions as testCoverageQuestions } from "./lessons/test-coverage/questions";
import { generators as testCoverageGenerators } from "./lessons/test-coverage/generators";
import { questions as testDebuggersQuestions } from "./lessons/test-debuggers/questions";
import { generators as testDebuggersGenerators } from "./lessons/test-debuggers/generators";
import { questions as testProfilingQuestions } from "./lessons/test-profiling/questions";
import { generators as testProfilingGenerators } from "./lessons/test-profiling/generators";
import { questions as testBenchmarkingQuestions } from "./lessons/test-benchmarking/questions";
import { generators as testBenchmarkingGenerators } from "./lessons/test-benchmarking/generators";
import { questions as testLoggingQuestions } from "./lessons/test-logging/questions";
import { generators as testLoggingGenerators } from "./lessons/test-logging/generators";
import { questions as designAbstractionQuestions } from "./lessons/design-abstraction/questions";
import { generators as designAbstractionGenerators } from "./lessons/design-abstraction/generators";
import { questions as designReadabilityQuestions } from "./lessons/design-readability/questions";
import { generators as designReadabilityGenerators } from "./lessons/design-readability/generators";
import { questions as designContractsQuestions } from "./lessons/design-contracts/questions";
import { generators as designContractsGenerators } from "./lessons/design-contracts/generators";
import { questions as designPatternsQuestions } from "./lessons/design-patterns/questions";
import { generators as designPatternsGenerators } from "./lessons/design-patterns/generators";
import { questions as designRefactoringQuestions } from "./lessons/design-refactoring/questions";
import { generators as designRefactoringGenerators } from "./lessons/design-refactoring/generators";
import { questions as designApisQuestions } from "./lessons/design-apis/questions";
import { generators as designApisGenerators } from "./lessons/design-apis/generators";
import { questions as designReviewQuestions } from "./lessons/design-review/questions";
import { generators as designReviewGenerators } from "./lessons/design-review/generators";
import { questions as designDocsQuestions } from "./lessons/design-docs/questions";
import { generators as designDocsGenerators } from "./lessons/design-docs/generators";
import { questions as la2SubspacesQuestions } from "./lessons/la2-subspaces/questions";
import { generators as la2SubspacesGenerators } from "./lessons/la2-subspaces/generators";
import { questions as la2BasesQuestions } from "./lessons/la2-bases/questions";
import { generators as la2BasesGenerators } from "./lessons/la2-bases/generators";
import { questions as la2FourSubspacesQuestions } from "./lessons/la2-four-subspaces/questions";
import { generators as la2FourSubspacesGenerators } from "./lessons/la2-four-subspaces/generators";
import { questions as la2CompleteSolutionQuestions } from "./lessons/la2-complete-solution/questions";
import { generators as la2CompleteSolutionGenerators } from "./lessons/la2-complete-solution/generators";
import { questions as la2ChangeOfBasisQuestions } from "./lessons/la2-change-of-basis/questions";
import { generators as la2ChangeOfBasisGenerators } from "./lessons/la2-change-of-basis/generators";
import { questions as la2OrthogonalityQuestions } from "./lessons/la2-orthogonality/questions";
import { generators as la2OrthogonalityGenerators } from "./lessons/la2-orthogonality/generators";
import { questions as la2LeastSquaresQuestions } from "./lessons/la2-least-squares/questions";
import { generators as la2LeastSquaresGenerators } from "./lessons/la2-least-squares/generators";
import { questions as la2GramSchmidtQuestions } from "./lessons/la2-gram-schmidt/questions";
import { generators as la2GramSchmidtGenerators } from "./lessons/la2-gram-schmidt/generators";
import { questions as la2EigenvaluesQuestions } from "./lessons/la2-eigenvalues/questions";
import { generators as la2EigenvaluesGenerators } from "./lessons/la2-eigenvalues/generators";
import { questions as la2DiagonalisationQuestions } from "./lessons/la2-diagonalisation/questions";
import { generators as la2DiagonalisationGenerators } from "./lessons/la2-diagonalisation/generators";
import { questions as la2SymmetricQuestions } from "./lessons/la2-symmetric/questions";
import { generators as la2SymmetricGenerators } from "./lessons/la2-symmetric/generators";
import { questions as la2SvdQuestions } from "./lessons/la2-svd/questions";
import { generators as la2SvdGenerators } from "./lessons/la2-svd/generators";
import { questions as la2LowRankQuestions } from "./lessons/la2-low-rank/questions";
import { generators as la2LowRankGenerators } from "./lessons/la2-low-rank/generators";
import { questions as la2PcaQuestions } from "./lessons/la2-pca/questions";
import { generators as la2PcaGenerators } from "./lessons/la2-pca/generators";
import { questions as mvPartialsQuestions } from "./lessons/mv-partials/questions";
import { generators as mvPartialsGenerators } from "./lessons/mv-partials/generators";
import { questions as mvDifferentiabilityQuestions } from "./lessons/mv-differentiability/questions";
import { generators as mvDifferentiabilityGenerators } from "./lessons/mv-differentiability/generators";
import { questions as mvChainRuleQuestions } from "./lessons/mv-chain-rule/questions";
import { generators as mvChainRuleGenerators } from "./lessons/mv-chain-rule/generators";
import { questions as mvHessianQuestions } from "./lessons/mv-hessian/questions";
import { generators as mvHessianGenerators } from "./lessons/mv-hessian/generators";
import { questions as mvMatrixCalculusQuestions } from "./lessons/mv-matrix-calculus/questions";
import { generators as mvMatrixCalculusGenerators } from "./lessons/mv-matrix-calculus/generators";
import { questions as mvBackpropagationQuestions } from "./lessons/mv-backpropagation/questions";
import { generators as mvBackpropagationGenerators } from "./lessons/mv-backpropagation/generators";
import { questions as mvAutodiffQuestions } from "./lessons/mv-autodiff/questions";
import { generators as mvAutodiffGenerators } from "./lessons/mv-autodiff/generators";
import { questions as mvDescentQuestions } from "./lessons/mv-descent/questions";
import { generators as mvDescentGenerators } from "./lessons/mv-descent/generators";
import { questions as mvLagrangeQuestions } from "./lessons/mv-lagrange/questions";
import { generators as mvLagrangeGenerators } from "./lessons/mv-lagrange/generators";
import { questions as mvIntegralsQuestions } from "./lessons/mv-integrals/questions";
import { generators as mvIntegralsGenerators } from "./lessons/mv-integrals/generators";
import { questions as probSpacesQuestions } from "./lessons/prob-spaces/questions";
import { generators as probSpacesGenerators } from "./lessons/prob-spaces/generators";
import { questions as probDiscreteQuestions } from "./lessons/prob-discrete/questions";
import { generators as probDiscreteGenerators } from "./lessons/prob-discrete/generators";
import { questions as probExpectationQuestions } from "./lessons/prob-expectation/questions";
import { generators as probExpectationGenerators } from "./lessons/prob-expectation/generators";
import { questions as probContinuousQuestions } from "./lessons/prob-continuous/questions";
import { generators as probContinuousGenerators } from "./lessons/prob-continuous/generators";
import { questions as probJointQuestions } from "./lessons/prob-joint/questions";
import { generators as probJointGenerators } from "./lessons/prob-joint/generators";
import { questions as probConditionalExpectationQuestions } from "./lessons/prob-conditional-expectation/questions";
import { generators as probConditionalExpectationGenerators } from "./lessons/prob-conditional-expectation/generators";
import { questions as probTransformationsQuestions } from "./lessons/prob-transformations/questions";
import { generators as probTransformationsGenerators } from "./lessons/prob-transformations/generators";
import { questions as probLlnQuestions } from "./lessons/prob-lln/questions";
import { generators as probLlnGenerators } from "./lessons/prob-lln/generators";
import { questions as probCltQuestions } from "./lessons/prob-clt/questions";
import { generators as probCltGenerators } from "./lessons/prob-clt/generators";
import { questions as probMultivariateNormalQuestions } from "./lessons/prob-multivariate-normal/questions";
import { generators as probMultivariateNormalGenerators } from "./lessons/prob-multivariate-normal/generators";
import { questions as probMarkovChainsQuestions } from "./lessons/prob-markov-chains/questions";
import { generators as probMarkovChainsGenerators } from "./lessons/prob-markov-chains/generators";
import { questions as probMonteCarloQuestions } from "./lessons/prob-monte-carlo/questions";
import { generators as probMonteCarloGenerators } from "./lessons/prob-monte-carlo/generators";
import { questions as concThreadsQuestions } from "./lessons/conc-threads/questions";
import { generators as concThreadsGenerators } from "./lessons/conc-threads/generators";
import { questions as concLocksQuestions } from "./lessons/conc-locks/questions";
import { generators as concLocksGenerators } from "./lessons/conc-locks/generators";
import { questions as concProcessesQuestions } from "./lessons/conc-processes/questions";
import { generators as concProcessesGenerators } from "./lessons/conc-processes/generators";
import { questions as concAsyncQuestions } from "./lessons/conc-async/questions";
import { generators as concAsyncGenerators } from "./lessons/conc-async/generators";
import { questions as concPatternsQuestions } from "./lessons/conc-patterns/questions";
import { generators as concPatternsGenerators } from "./lessons/conc-patterns/generators";
import { questions as concMemoryModelsQuestions } from "./lessons/conc-memory-models/questions";
import { generators as concMemoryModelsGenerators } from "./lessons/conc-memory-models/generators";
import { questions as netLayersQuestions } from "./lessons/net-layers/questions";
import { generators as netLayersGenerators } from "./lessons/net-layers/generators";
import { questions as netHttpQuestions } from "./lessons/net-http/questions";
import { generators as netHttpGenerators } from "./lessons/net-http/generators";
import { questions as netJavascriptQuestions } from "./lessons/net-javascript/questions";
import { generators as netJavascriptGenerators } from "./lessons/net-javascript/generators";
import { questions as netTypescriptQuestions } from "./lessons/net-typescript/questions";
import { generators as netTypescriptGenerators } from "./lessons/net-typescript/generators";
import { questions as netAsyncTsQuestions } from "./lessons/net-async-ts/questions";
import { generators as netAsyncTsGenerators } from "./lessons/net-async-ts/generators";
import { questions as netServerQuestions } from "./lessons/net-server/questions";
import { generators as netServerGenerators } from "./lessons/net-server/generators";
import { questions as netStreamingQuestions } from "./lessons/net-streaming/questions";
import { generators as netStreamingGenerators } from "./lessons/net-streaming/generators";
import { questions as netAuthQuestions } from "./lessons/net-auth/questions";
import { generators as netAuthGenerators } from "./lessons/net-auth/generators";
import { questions as netPerformanceQuestions } from "./lessons/net-performance/questions";
import { generators as netPerformanceGenerators } from "./lessons/net-performance/generators";
import { questions as sqlRelationalQuestions } from "./lessons/sql-relational/questions";
import { generators as sqlRelationalGenerators } from "./lessons/sql-relational/generators";
import { questions as sqlJoinsQuestions } from "./lessons/sql-joins/questions";
import { generators as sqlJoinsGenerators } from "./lessons/sql-joins/generators";
import { questions as sqlAggregationQuestions } from "./lessons/sql-aggregation/questions";
import { generators as sqlAggregationGenerators } from "./lessons/sql-aggregation/generators";
import { questions as sqlSubqueriesQuestions } from "./lessons/sql-subqueries/questions";
import { generators as sqlSubqueriesGenerators } from "./lessons/sql-subqueries/generators";
import { questions as sqlWindowsQuestions } from "./lessons/sql-windows/questions";
import { generators as sqlWindowsGenerators } from "./lessons/sql-windows/generators";
import { questions as sqlDesignQuestions } from "./lessons/sql-design/questions";
import { generators as sqlDesignGenerators } from "./lessons/sql-design/generators";
import { questions as sqlIndexesQuestions } from "./lessons/sql-indexes/questions";
import { generators as sqlIndexesGenerators } from "./lessons/sql-indexes/generators";
import { questions as sqlPlansQuestions } from "./lessons/sql-plans/questions";
import { generators as sqlPlansGenerators } from "./lessons/sql-plans/generators";
import { questions as sqlTransactionsQuestions } from "./lessons/sql-transactions/questions";
import { generators as sqlTransactionsGenerators } from "./lessons/sql-transactions/generators";
import { questions as sqlPythonQuestions } from "./lessons/sql-python/questions";
import { generators as sqlPythonGenerators } from "./lessons/sql-python/generators";
import { questions as opsGitHistoryQuestions } from "./lessons/ops-git-history/questions";
import { generators as opsGitHistoryGenerators } from "./lessons/ops-git-history/generators";
import { questions as opsGitRecoveryQuestions } from "./lessons/ops-git-recovery/questions";
import { generators as opsGitRecoveryGenerators } from "./lessons/ops-git-recovery/generators";
import { questions as opsCollaborationQuestions } from "./lessons/ops-collaboration/questions";
import { generators as opsCollaborationGenerators } from "./lessons/ops-collaboration/generators";
import { questions as opsCiQuestions } from "./lessons/ops-ci/questions";
import { generators as opsCiGenerators } from "./lessons/ops-ci/generators";
import { questions as opsCiSpeedQuestions } from "./lessons/ops-ci-speed/questions";
import { generators as opsCiSpeedGenerators } from "./lessons/ops-ci-speed/generators";
import { questions as opsImagesQuestions } from "./lessons/ops-images/questions";
import { generators as opsImagesGenerators } from "./lessons/ops-images/generators";
import { questions as opsContainersQuestions } from "./lessons/ops-containers/questions";
import { generators as opsContainersGenerators } from "./lessons/ops-containers/generators";
import { questions as opsEnvironmentsQuestions } from "./lessons/ops-environments/questions";
import { generators as opsEnvironmentsGenerators } from "./lessons/ops-environments/generators";

/** Each lesson's own bank, by lesson id, written questions first, before its reading questions are derived from it. */
export const BASE_BANKS: Record<string, BankTemplate[]> = {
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
  "alg-inequalities": [...algInequalitiesQuestions, ...algInequalitiesGenerators],
  "alg-simultaneous": [...algSimultaneousQuestions, ...algSimultaneousGenerators],
  "py-def": [...pyDefQuestions, ...pyDefGenerators],
  "fn-functions": [...fnFunctionsQuestions, ...fnFunctionsGenerators],
  "py-return": [...pyReturnQuestions, ...pyReturnGenerators],
  "fn-linear": [...fnLinearQuestions, ...fnLinearGenerators],
  "py-scope": [...pyScopeQuestions, ...pyScopeGenerators],
  "fn-quadratics": [...fnQuadraticsQuestions, ...fnQuadraticsGenerators],
  "fn-polynomials": [...fnPolynomialsQuestions, ...fnPolynomialsGenerators],
  "fn-composition": [...fnCompositionQuestions, ...fnCompositionGenerators],
  "py-recursion": [...pyRecursionQuestions, ...pyRecursionGenerators],
  "fn-transformations": [...fnTransformationsQuestions, ...fnTransformationsGenerators],
  "mean-of-a-list": [...meanOfAListQuestions, ...meanOfAListGenerators],
  "stats-estimators": [...statsEstimatorsQuestions, ...statsEstimatorsGenerators],
  "stats-mle": [...statsMleQuestions, ...statsMleGenerators],
  "stats-intervals": [...statsIntervalsQuestions, ...statsIntervalsGenerators],
  "stats-testing": [...statsTestingQuestions, ...statsTestingGenerators],
  "stats-comparing": [...statsComparingQuestions, ...statsComparingGenerators],
  "stats-regression": [...statsRegressionQuestions, ...statsRegressionGenerators],
  "stats-bayesian": [...statsBayesianQuestions, ...statsBayesianGenerators],
  "stats-experiments": [...statsExperimentsQuestions, ...statsExperimentsGenerators],
  "opt-convexity": [...optConvexityQuestions, ...optConvexityGenerators],
  "opt-gd-analysis": [...optGdAnalysisQuestions, ...optGdAnalysisGenerators],
  "opt-momentum": [...optMomentumQuestions, ...optMomentumGenerators],
  "opt-sgd": [...optSgdQuestions, ...optSgdGenerators],
  "opt-adaptive": [...optAdaptiveQuestions, ...optAdaptiveGenerators],
  "opt-newton": [...optNewtonQuestions, ...optNewtonGenerators],
  "opt-duality": [...optDualityQuestions, ...optDualityGenerators],
  "opt-regularisation": [...optRegularisationQuestions, ...optRegularisationGenerators],
  "opt-nonconvex": [...optNonconvexQuestions, ...optNonconvexGenerators],
  "info-entropy": [...infoEntropyQuestions, ...infoEntropyGenerators],
  "info-joint": [...infoJointQuestions, ...infoJointGenerators],
  "info-kl": [...infoKlQuestions, ...infoKlGenerators],
  "info-continuous": [...infoContinuousQuestions, ...infoContinuousGenerators],
  "info-mutual": [...infoMutualQuestions, ...infoMutualGenerators],
  "info-coding": [...infoCodingQuestions, ...infoCodingGenerators],
  "info-compression": [...infoCompressionQuestions, ...infoCompressionGenerators],
  "nm-floating-point": [...nmFloatingPointQuestions, ...nmFloatingPointGenerators],
  "nm-error": [...nmErrorQuestions, ...nmErrorGenerators],
  "nm-summation": [...nmSummationQuestions, ...nmSummationGenerators],
  "nm-conditioning": [...nmConditioningQuestions, ...nmConditioningGenerators],
  "nm-low-precision": [...nmLowPrecisionQuestions, ...nmLowPrecisionGenerators],
  "nm-linear-systems": [...nmLinearSystemsQuestions, ...nmLinearSystemsGenerators],
  "nm-iterative": [...nmIterativeQuestions, ...nmIterativeGenerators],
  "nm-odes": [...nmOdesQuestions, ...nmOdesGenerators],
  "ex-log-equations": [...exLogEquationsQuestions, ...exLogEquationsGenerators],
  "py-tuples": [...pyTuplesQuestions, ...pyTuplesGenerators],
  "ex-logarithms": [...exLogarithmsQuestions, ...exLogarithmsGenerators],
  "py-dicts": [...pyDictsQuestions, ...pyDictsGenerators],
  "ex-growth": [...exGrowthQuestions, ...exGrowthGenerators],
  "py-comprehensions": [...pyComprehensionsQuestions, ...pyComprehensionsGenerators],
  "ex-roots": [...exRootsQuestions, ...exRootsGenerators],
  "py-mutation": [...pyMutationQuestions, ...pyMutationGenerators],
  "ex-powers": [...exPowersQuestions, ...exPowersGenerators],
  "py-lists": [...pyListsQuestions, ...pyListsGenerators],
  "py-files": [...pyFilesQuestions, ...pyFilesGenerators],
  "py-try": [...pyTryQuestions, ...pyTryGenerators],
  "py-raise": [...pyRaiseQuestions, ...pyRaiseGenerators],
  "py-parsing": [...pyParsingQuestions, ...pyParsingGenerators],
  "py-json": [...pyJsonQuestions, ...pyJsonGenerators],
  "geo-angles": [...geoAnglesQuestions, ...geoAnglesGenerators],
  "geo-area": [...geoAreaQuestions, ...geoAreaGenerators],
  "geo-pythagoras": [...geoPythagorasQuestions, ...geoPythagorasGenerators],
  "geo-trig": [...geoTrigQuestions, ...geoTrigGenerators],
  "geo-unit-circle": [...geoUnitCircleQuestions, ...geoUnitCircleGenerators],
  "geo-similarity": [...geoSimilarityQuestions, ...geoSimilarityGenerators],
  "geo-triangles": [...geoTrianglesQuestions, ...geoTrianglesGenerators],
  "geo-identities": [...geoIdentitiesQuestions, ...geoIdentitiesGenerators],
  "py-state": [...pyStateQuestions, ...pyStateGenerators],
  "seq-sequences": [...seqSequencesQuestions, ...seqSequencesGenerators],
  "py-boundaries": [...pyBoundariesQuestions, ...pyBoundariesGenerators],
  "seq-arithmetic": [...seqArithmeticQuestions, ...seqArithmeticGenerators],
  "py-inspect": [...pyInspectQuestions, ...pyInspectGenerators],
  "seq-sigma": [...seqSigmaQuestions, ...seqSigmaGenerators],
  "seq-geometric": [...seqGeometricQuestions, ...seqGeometricGenerators],
  "py-silent-bugs": [...pySilentBugsQuestions, ...pySilentBugsGenerators],
  "seq-limits": [...seqLimitsQuestions, ...seqLimitsGenerators],
  "py-pytest": [...pyPytestQuestions, ...pyPytestGenerators],
  "py-raises": [...pyRaisesQuestions, ...pyRaisesGenerators],
  "py-parametrize": [...pyParametrizeQuestions, ...pyParametrizeGenerators],
  "py-fixtures": [...pyFixturesQuestions, ...pyFixturesGenerators],
  "py-tdd": [...pyTddQuestions, ...pyTddGenerators],
  "cnt-product": [...cntProductQuestions, ...cntProductGenerators],
  "cnt-arrange": [...cntArrangeQuestions, ...cntArrangeGenerators],
  "cnt-choose": [...cntChooseQuestions, ...cntChooseGenerators],
  "prob-chance": [...probChanceQuestions, ...probChanceGenerators],
  "prob-conditional": [...probConditionalQuestions, ...probConditionalGenerators],
  "prob-trials": [...probTrialsQuestions, ...probTrialsGenerators],
  "prob-bayes": [...probBayesQuestions, ...probBayesGenerators],
  "py-shell": [...pyShellQuestions, ...pyShellGenerators],
  "py-pipes": [...pyPipesQuestions, ...pyPipesGenerators],
  "py-cli": [...pyCliQuestions, ...pyCliGenerators],
  "py-git": [...pyGitQuestions, ...pyGitGenerators],
  "py-branches": [...pyBranchesQuestions, ...pyBranchesGenerators],
  "py-remotes": [...pyRemotesQuestions, ...pyRemotesGenerators],
  "log-statements": [...logStatementsQuestions, ...logStatementsGenerators],
  "log-conditionals": [...logConditionalsQuestions, ...logConditionalsGenerators],
  "log-validity": [...logValidityQuestions, ...logValidityGenerators],
  "log-deduction": [...logDeductionQuestions, ...logDeductionGenerators],
  "log-quantifiers": [...logQuantifiersQuestions, ...logQuantifiersGenerators],
  "log-proofs": [...logProofsQuestions, ...logProofsGenerators],
  "py-sets": [...pySetsQuestions, ...pySetsGenerators],
  "dm-sets": [...dmSetsQuestions, ...dmSetsGenerators],
  "py-first-class": [...pyFirstClassQuestions, ...pyFirstClassGenerators],
  "dm-functions": [...dmFunctionsQuestions, ...dmFunctionsGenerators],
  "dm-relations": [...dmRelationsQuestions, ...dmRelationsGenerators],
  "dm-cardinality": [...dmCardinalityQuestions, ...dmCardinalityGenerators],
  "py-closures": [...pyClosuresQuestions, ...pyClosuresGenerators],
  "py-decorators": [...pyDecoratorsQuestions, ...pyDecoratorsGenerators],
  "dm-induction": [...dmInductionQuestions, ...dmInductionGenerators],
  "dm-recurrences": [...dmRecurrencesQuestions, ...dmRecurrencesGenerators],
  "dm-bezout": [...dmBezoutQuestions, ...dmBezoutGenerators],
  "py-classes": [...pyClassesQuestions, ...pyClassesGenerators],
  "py-special-methods": [...pySpecialMethodsQuestions, ...pySpecialMethodsGenerators],
  "py-inheritance": [...pyInheritanceQuestions, ...pyInheritanceGenerators],
  "dm-congruences": [...dmCongruencesQuestions, ...dmCongruencesGenerators],
  "py-generators": [...pyGeneratorsQuestions, ...pyGeneratorsGenerators],
  "py-context-managers": [...pyContextManagersQuestions, ...pyContextManagersGenerators],
  "py-typing": [...pyTypingQuestions, ...pyTypingGenerators],
  "py-packages": [...pyPackagesQuestions, ...pyPackagesGenerators],
  "dm-graphs": [...dmGraphsQuestions, ...dmGraphsGenerators],
  "dm-trees": [...dmTreesQuestions, ...dmTreesGenerators],
  "ds-complexity": [...dsComplexityQuestions, ...dsComplexityGenerators],
  "calc-limits": [...calcLimitsQuestions, ...calcLimitsGenerators],
  "calc-continuity": [...calcContinuityQuestions, ...calcContinuityGenerators],
  "ds-binary-search": [...dsBinarySearchQuestions, ...dsBinarySearchGenerators],
  "calc-derivatives": [...calcDerivativesQuestions, ...calcDerivativesGenerators],
  "calc-rules": [...calcRulesQuestions, ...calcRulesGenerators],
  "ds-sorting": [...dsSortingQuestions, ...dsSortingGenerators],
  "ds-quicksort": [...dsQuicksortQuestions, ...dsQuicksortGenerators],
  "ds-recurrences": [...dsRecurrencesQuestions, ...dsRecurrencesGenerators],
  "ds-linked-lists": [...dsLinkedListsQuestions, ...dsLinkedListsGenerators],
  "ds-hash-tables": [...dsHashTablesQuestions, ...dsHashTablesGenerators],
  "calc-chain-rule": [...calcChainRuleQuestions, ...calcChainRuleGenerators],
  "calc-mvt": [...calcMvtQuestions, ...calcMvtGenerators],
  "ds-heaps": [...dsHeapsQuestions, ...dsHeapsGenerators],
  "ds-trees": [...dsTreesQuestions, ...dsTreesGenerators],
  "calc-extrema": [...calcExtremaQuestions, ...calcExtremaGenerators],
  "calc-approximation": [...calcApproximationQuestions, ...calcApproximationGenerators],
  "calc-taylor": [...calcTaylorQuestions, ...calcTaylorGenerators],
  "calc-gradient-descent": [...calcGradientDescentQuestions, ...calcGradientDescentGenerators],
  "ds-graph-search": [...dsGraphSearchQuestions, ...dsGraphSearchGenerators],
  "ds-weighted-graphs": [...dsWeightedGraphsQuestions, ...dsWeightedGraphsGenerators],
  "ds-greedy": [...dsGreedyQuestions, ...dsGreedyGenerators],
  "ds-dynamic-programming": [...dsDynamicProgrammingQuestions, ...dsDynamicProgrammingGenerators],
  "ds-dp-tables": [...dsDpTablesQuestions, ...dsDpTablesGenerators],
  "ds-backtracking": [...dsBacktrackingQuestions, ...dsBacktrackingGenerators],
  "calc-integrals": [...calcIntegralsQuestions, ...calcIntegralsGenerators],
  "calc-ftc": [...calcFtcQuestions, ...calcFtcGenerators],
  "calc-techniques": [...calcTechniquesQuestions, ...calcTechniquesGenerators],
  "calc-series": [...calcSeriesQuestions, ...calcSeriesGenerators],
  "sys-bits": [...sysBitsQuestions, ...sysBitsGenerators],
  "sys-integers": [...sysIntegersQuestions, ...sysIntegersGenerators],
  "sys-bytes": [...sysBytesQuestions, ...sysBytesGenerators],
  "sys-binary-formats": [...sysBinaryFormatsQuestions, ...sysBinaryFormatsGenerators],
  "sys-c": [...sysCQuestions, ...sysCGenerators],
  "sys-pointers": [...sysPointersQuestions, ...sysPointersGenerators],
  "sys-structs": [...sysStructsQuestions, ...sysStructsGenerators],
  "sys-memory": [...sysMemoryQuestions, ...sysMemoryGenerators],
  "sys-memory-bugs": [...sysMemoryBugsQuestions, ...sysMemoryBugsGenerators],
  "sys-compilation": [...sysCompilationQuestions, ...sysCompilationGenerators],
  "sys-virtual-memory": [...sysVirtualMemoryQuestions, ...sysVirtualMemoryGenerators],
  "sys-processes": [...sysProcessesQuestions, ...sysProcessesGenerators],
  "sys-files": [...sysFilesQuestions, ...sysFilesGenerators],
  "sys-environment": [...sysEnvironmentQuestions, ...sysEnvironmentGenerators],
  "la-vectors": [...laVectorsQuestions, ...laVectorsGenerators],
  "la-dot-product": [...laDotProductQuestions, ...laDotProductGenerators],
  "la-matrices": [...laMatricesQuestions, ...laMatricesGenerators],
  "la-matrix-multiply": [...laMatrixMultiplyQuestions, ...laMatrixMultiplyGenerators],
  "la-elimination": [...laEliminationQuestions, ...laEliminationGenerators],
  "la-elimination-matrices": [...laEliminationMatricesQuestions, ...laEliminationMatricesGenerators],
  "la-inverses": [...laInversesQuestions, ...laInversesGenerators],
  "la-lu": [...laLuQuestions, ...laLuGenerators],
  "la-transpose": [...laTransposeQuestions, ...laTransposeGenerators],
  "la-determinants": [...laDeterminantsQuestions, ...laDeterminantsGenerators],
  "cpp-basics": [...cppBasicsQuestions, ...cppBasicsGenerators],
  "cpp-raii": [...cppRaiiQuestions, ...cppRaiiGenerators],
  "cpp-move": [...cppMoveQuestions, ...cppMoveGenerators],
  "cpp-templates": [...cppTemplatesQuestions, ...cppTemplatesGenerators],
  "cpp-layout": [...cppLayoutQuestions, ...cppLayoutGenerators],
  "cpp-optimiser": [...cppOptimiserQuestions, ...cppOptimiserGenerators],
  "cpp-undefined": [...cppUndefinedQuestions, ...cppUndefinedGenerators],
  "cpp-bindings": [...cppBindingsQuestions, ...cppBindingsGenerators],
  "cpp-builds": [...cppBuildsQuestions, ...cppBuildsGenerators],
  "test-doubles": [...testDoublesQuestions, ...testDoublesGenerators],
  "test-properties": [...testPropertiesQuestions, ...testPropertiesGenerators],
  "test-coverage": [...testCoverageQuestions, ...testCoverageGenerators],
  "test-debuggers": [...testDebuggersQuestions, ...testDebuggersGenerators],
  "test-profiling": [...testProfilingQuestions, ...testProfilingGenerators],
  "test-benchmarking": [...testBenchmarkingQuestions, ...testBenchmarkingGenerators],
  "test-logging": [...testLoggingQuestions, ...testLoggingGenerators],
  "design-abstraction": [...designAbstractionQuestions, ...designAbstractionGenerators],
  "design-readability": [...designReadabilityQuestions, ...designReadabilityGenerators],
  "design-contracts": [...designContractsQuestions, ...designContractsGenerators],
  "design-patterns": [...designPatternsQuestions, ...designPatternsGenerators],
  "design-refactoring": [...designRefactoringQuestions, ...designRefactoringGenerators],
  "design-apis": [...designApisQuestions, ...designApisGenerators],
  "design-review": [...designReviewQuestions, ...designReviewGenerators],
  "design-docs": [...designDocsQuestions, ...designDocsGenerators],
  "la2-subspaces": [...la2SubspacesQuestions, ...la2SubspacesGenerators],
  "la2-bases": [...la2BasesQuestions, ...la2BasesGenerators],
  "la2-four-subspaces": [...la2FourSubspacesQuestions, ...la2FourSubspacesGenerators],
  "la2-complete-solution": [...la2CompleteSolutionQuestions, ...la2CompleteSolutionGenerators],
  "la2-change-of-basis": [...la2ChangeOfBasisQuestions, ...la2ChangeOfBasisGenerators],
  "la2-orthogonality": [...la2OrthogonalityQuestions, ...la2OrthogonalityGenerators],
  "la2-least-squares": [...la2LeastSquaresQuestions, ...la2LeastSquaresGenerators],
  "la2-gram-schmidt": [...la2GramSchmidtQuestions, ...la2GramSchmidtGenerators],
  "la2-eigenvalues": [...la2EigenvaluesQuestions, ...la2EigenvaluesGenerators],
  "la2-diagonalisation": [...la2DiagonalisationQuestions, ...la2DiagonalisationGenerators],
  "la2-symmetric": [...la2SymmetricQuestions, ...la2SymmetricGenerators],
  "la2-svd": [...la2SvdQuestions, ...la2SvdGenerators],
  "la2-low-rank": [...la2LowRankQuestions, ...la2LowRankGenerators],
  "la2-pca": [...la2PcaQuestions, ...la2PcaGenerators],
  "mv-partials": [...mvPartialsQuestions, ...mvPartialsGenerators],
  "mv-differentiability": [...mvDifferentiabilityQuestions, ...mvDifferentiabilityGenerators],
  "mv-chain-rule": [...mvChainRuleQuestions, ...mvChainRuleGenerators],
  "mv-hessian": [...mvHessianQuestions, ...mvHessianGenerators],
  "mv-matrix-calculus": [...mvMatrixCalculusQuestions, ...mvMatrixCalculusGenerators],
  "mv-backpropagation": [...mvBackpropagationQuestions, ...mvBackpropagationGenerators],
  "mv-autodiff": [...mvAutodiffQuestions, ...mvAutodiffGenerators],
  "mv-descent": [...mvDescentQuestions, ...mvDescentGenerators],
  "mv-lagrange": [...mvLagrangeQuestions, ...mvLagrangeGenerators],
  "mv-integrals": [...mvIntegralsQuestions, ...mvIntegralsGenerators],
  "prob-spaces": [...probSpacesQuestions, ...probSpacesGenerators],
  "prob-discrete": [...probDiscreteQuestions, ...probDiscreteGenerators],
  "prob-expectation": [...probExpectationQuestions, ...probExpectationGenerators],
  "prob-continuous": [...probContinuousQuestions, ...probContinuousGenerators],
  "prob-joint": [...probJointQuestions, ...probJointGenerators],
  "prob-conditional-expectation": [...probConditionalExpectationQuestions, ...probConditionalExpectationGenerators],
  "prob-transformations": [...probTransformationsQuestions, ...probTransformationsGenerators],
  "prob-lln": [...probLlnQuestions, ...probLlnGenerators],
  "prob-clt": [...probCltQuestions, ...probCltGenerators],
  "prob-multivariate-normal": [...probMultivariateNormalQuestions, ...probMultivariateNormalGenerators],
  "prob-markov-chains": [...probMarkovChainsQuestions, ...probMarkovChainsGenerators],
  "prob-monte-carlo": [...probMonteCarloQuestions, ...probMonteCarloGenerators],
  "conc-threads": [...concThreadsQuestions, ...concThreadsGenerators],
  "conc-locks": [...concLocksQuestions, ...concLocksGenerators],
  "conc-processes": [...concProcessesQuestions, ...concProcessesGenerators],
  "conc-async": [...concAsyncQuestions, ...concAsyncGenerators],
  "conc-patterns": [...concPatternsQuestions, ...concPatternsGenerators],
  "conc-memory-models": [...concMemoryModelsQuestions, ...concMemoryModelsGenerators],
  "net-layers": [...netLayersQuestions, ...netLayersGenerators],
  "net-http": [...netHttpQuestions, ...netHttpGenerators],
  "net-javascript": [...netJavascriptQuestions, ...netJavascriptGenerators],
  "net-typescript": [...netTypescriptQuestions, ...netTypescriptGenerators],
  "net-async-ts": [...netAsyncTsQuestions, ...netAsyncTsGenerators],
  "net-server": [...netServerQuestions, ...netServerGenerators],
  "net-streaming": [...netStreamingQuestions, ...netStreamingGenerators],
  "net-auth": [...netAuthQuestions, ...netAuthGenerators],
  "net-performance": [...netPerformanceQuestions, ...netPerformanceGenerators],
  "sql-relational": [...sqlRelationalQuestions, ...sqlRelationalGenerators],
  "sql-joins": [...sqlJoinsQuestions, ...sqlJoinsGenerators],
  "sql-aggregation": [...sqlAggregationQuestions, ...sqlAggregationGenerators],
  "sql-subqueries": [...sqlSubqueriesQuestions, ...sqlSubqueriesGenerators],
  "sql-windows": [...sqlWindowsQuestions, ...sqlWindowsGenerators],
  "sql-design": [...sqlDesignQuestions, ...sqlDesignGenerators],
  "sql-indexes": [...sqlIndexesQuestions, ...sqlIndexesGenerators],
  "sql-plans": [...sqlPlansQuestions, ...sqlPlansGenerators],
  "sql-transactions": [...sqlTransactionsQuestions, ...sqlTransactionsGenerators],
  "sql-python": [...sqlPythonQuestions, ...sqlPythonGenerators],
  "ops-git-history": [...opsGitHistoryQuestions, ...opsGitHistoryGenerators],
  "ops-git-recovery": [...opsGitRecoveryQuestions, ...opsGitRecoveryGenerators],
  "ops-collaboration": [...opsCollaborationQuestions, ...opsCollaborationGenerators],
  "ops-ci": [...opsCiQuestions, ...opsCiGenerators],
  "ops-ci-speed": [...opsCiSpeedQuestions, ...opsCiSpeedGenerators],
  "ops-images": [...opsImagesQuestions, ...opsImagesGenerators],
  "ops-containers": [...opsContainersQuestions, ...opsContainersGenerators],
  "ops-environments": [...opsEnvironmentsQuestions, ...opsEnvironmentsGenerators],
};

/** Each lesson's bank, by lesson id: its own questions, then the reading questions derived from them (./reading.ts). */
export const BANKS: Record<string, BankTemplate[]> = Object.fromEntries(
  Object.entries(BASE_BANKS).map(([lesson, bank]) => [
    lesson,
    [...bank, ...readingTemplates(lesson, bank)].map((t) =>
      asksWhatItPrints(t.make(seeded(0))) ? { ...t, prints: true } : t,
    ),
  ]),
);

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
