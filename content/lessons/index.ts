/**
 * Every written lesson's spec, by id. Specs hold no answers, so this is
 * safe anywhere, the browser included. Answers are in ./keys.ts, which is
 * server only; the pages themselves are in ./bodies.tsx.
 */
import type { LessonSpec } from "@/content/types";
import { lesson as algBrackets } from "./alg-brackets/lesson";
import { lesson as algEquations } from "./alg-equations/lesson";
import { lesson as algExpressions } from "./alg-expressions/lesson";
import { lesson as algFormulas } from "./alg-formulas/lesson";
import { lesson as algInequalities } from "./alg-inequalities/lesson";
import { lesson as algSimultaneous } from "./alg-simultaneous/lesson";
import { lesson as fnFunctions } from "./fn-functions/lesson";
import { lesson as fnLinear } from "./fn-linear/lesson";
import { lesson as fnQuadratics } from "./fn-quadratics/lesson";
import { lesson as fnPolynomials } from "./fn-polynomials/lesson";
import { lesson as fnTransformations } from "./fn-transformations/lesson";
import { lesson as fnComposition } from "./fn-composition/lesson";
import { lesson as meanOfAList } from "./mean-of-a-list/lesson";
import { lesson as statsEstimators } from "./stats-estimators/lesson";
import { lesson as statsMle } from "./stats-mle/lesson";
import { lesson as statsIntervals } from "./stats-intervals/lesson";
import { lesson as statsTesting } from "./stats-testing/lesson";
import { lesson as statsComparing } from "./stats-comparing/lesson";
import { lesson as statsRegression } from "./stats-regression/lesson";
import { lesson as statsBayesian } from "./stats-bayesian/lesson";
import { lesson as statsExperiments } from "./stats-experiments/lesson";
import { lesson as optConvexity } from "./opt-convexity/lesson";
import { lesson as optGdAnalysis } from "./opt-gd-analysis/lesson";
import { lesson as optMomentum } from "./opt-momentum/lesson";
import { lesson as optSgd } from "./opt-sgd/lesson";
import { lesson as optAdaptive } from "./opt-adaptive/lesson";
import { lesson as optNewton } from "./opt-newton/lesson";
import { lesson as optDuality } from "./opt-duality/lesson";
import { lesson as optRegularisation } from "./opt-regularisation/lesson";
import { lesson as optNonconvex } from "./opt-nonconvex/lesson";
import { lesson as infoEntropy } from "./info-entropy/lesson";
import { lesson as infoJoint } from "./info-joint/lesson";
import { lesson as infoKl } from "./info-kl/lesson";
import { lesson as infoContinuous } from "./info-continuous/lesson";
import { lesson as infoMutual } from "./info-mutual/lesson";
import { lesson as infoCoding } from "./info-coding/lesson";
import { lesson as infoCompression } from "./info-compression/lesson";
import { lesson as nmFloatingPoint } from "./nm-floating-point/lesson";
import { lesson as nmError } from "./nm-error/lesson";
import { lesson as nmSummation } from "./nm-summation/lesson";
import { lesson as nmConditioning } from "./nm-conditioning/lesson";
import { lesson as nmLowPrecision } from "./nm-low-precision/lesson";
import { lesson as nmLinearSystems } from "./nm-linear-systems/lesson";
import { lesson as nmIterative } from "./nm-iterative/lesson";
import { lesson as nmOdes } from "./nm-odes/lesson";
import { lesson as numDecimals } from "./num-decimals/lesson";
import { lesson as numDivision } from "./num-division/lesson";
import { lesson as numEstimation } from "./num-estimation/lesson";
import { lesson as numFractionArithmetic } from "./num-fraction-arithmetic/lesson";
import { lesson as numFractions } from "./num-fractions/lesson";
import { lesson as numIntegers } from "./num-integers/lesson";
import { lesson as numLaws } from "./num-laws/lesson";
import { lesson as numPercentages } from "./num-percentages/lesson";
import { lesson as numPlaceValue } from "./num-place-value/lesson";
import { lesson as numPrimes } from "./num-primes/lesson";
import { lesson as numRatios } from "./num-ratios/lesson";
import { lesson as pyArithmetic } from "./py-arithmetic/lesson";
import { lesson as pyBooleans } from "./py-booleans/lesson";
import { lesson as pyDef } from "./py-def/lesson";
import { lesson as pyErrors } from "./py-errors/lesson";
import { lesson as pyFirstProgram } from "./py-first-program/lesson";
import { lesson as pyFloats } from "./py-floats/lesson";
import { lesson as pyFor } from "./py-for/lesson";
import { lesson as pyIf } from "./py-if/lesson";
import { lesson as pyIndexing } from "./py-indexing/lesson";
import { lesson as pyLoopControl } from "./py-loop-control/lesson";
import { lesson as pyMethods } from "./py-methods/lesson";
import { lesson as pyNestedLoops } from "./py-nested-loops/lesson";
import { lesson as pyPrograms } from "./py-programs/lesson";
import { lesson as pyRecursion } from "./py-recursion/lesson";
import { lesson as pyReturn } from "./py-return/lesson";
import { lesson as pyScope } from "./py-scope/lesson";
import { lesson as pyText } from "./py-text/lesson";
import { lesson as pyTypes } from "./py-types/lesson";
import { lesson as pyVariables } from "./py-variables/lesson";
import { lesson as pyWhile } from "./py-while/lesson";
import { lesson as exLogEquations } from "./ex-log-equations/lesson";
import { lesson as pyTuples } from "./py-tuples/lesson";
import { lesson as exLogarithms } from "./ex-logarithms/lesson";
import { lesson as pyDicts } from "./py-dicts/lesson";
import { lesson as exGrowth } from "./ex-growth/lesson";
import { lesson as pyComprehensions } from "./py-comprehensions/lesson";
import { lesson as exRoots } from "./ex-roots/lesson";
import { lesson as pyMutation } from "./py-mutation/lesson";
import { lesson as exPowers } from "./ex-powers/lesson";
import { lesson as pyLists } from "./py-lists/lesson";
import { lesson as pyFiles } from "./py-files/lesson";
import { lesson as pyTry } from "./py-try/lesson";
import { lesson as pyRaise } from "./py-raise/lesson";
import { lesson as pyParsing } from "./py-parsing/lesson";
import { lesson as pyJson } from "./py-json/lesson";
import { lesson as geoAngles } from "./geo-angles/lesson";
import { lesson as geoArea } from "./geo-area/lesson";
import { lesson as geoPythagoras } from "./geo-pythagoras/lesson";
import { lesson as geoTrig } from "./geo-trig/lesson";
import { lesson as geoUnitCircle } from "./geo-unit-circle/lesson";
import { lesson as geoSimilarity } from "./geo-similarity/lesson";
import { lesson as geoTriangles } from "./geo-triangles/lesson";
import { lesson as geoIdentities } from "./geo-identities/lesson";
import { lesson as pyState } from "./py-state/lesson";
import { lesson as seqSequences } from "./seq-sequences/lesson";
import { lesson as pyBoundaries } from "./py-boundaries/lesson";
import { lesson as seqArithmetic } from "./seq-arithmetic/lesson";
import { lesson as pyInspect } from "./py-inspect/lesson";
import { lesson as seqSigma } from "./seq-sigma/lesson";
import { lesson as seqGeometric } from "./seq-geometric/lesson";
import { lesson as pySilentBugs } from "./py-silent-bugs/lesson";
import { lesson as seqLimits } from "./seq-limits/lesson";
import { lesson as pyPytest } from "./py-pytest/lesson";
import { lesson as pyRaises } from "./py-raises/lesson";
import { lesson as pyParametrize } from "./py-parametrize/lesson";
import { lesson as pyFixtures } from "./py-fixtures/lesson";
import { lesson as pyTdd } from "./py-tdd/lesson";
import { lesson as cntProduct } from "./cnt-product/lesson";
import { lesson as cntArrange } from "./cnt-arrange/lesson";
import { lesson as cntChoose } from "./cnt-choose/lesson";
import { lesson as probChance } from "./prob-chance/lesson";
import { lesson as probConditional } from "./prob-conditional/lesson";
import { lesson as probTrials } from "./prob-trials/lesson";
import { lesson as probBayes } from "./prob-bayes/lesson";
import { lesson as pyShell } from "./py-shell/lesson";
import { lesson as pyPipes } from "./py-pipes/lesson";
import { lesson as pyCli } from "./py-cli/lesson";
import { lesson as pyGit } from "./py-git/lesson";
import { lesson as pyBranches } from "./py-branches/lesson";
import { lesson as pyRemotes } from "./py-remotes/lesson";
import { lesson as logStatements } from "./log-statements/lesson";
import { lesson as logConditionals } from "./log-conditionals/lesson";
import { lesson as logValidity } from "./log-validity/lesson";
import { lesson as logDeduction } from "./log-deduction/lesson";
import { lesson as logQuantifiers } from "./log-quantifiers/lesson";
import { lesson as logProofs } from "./log-proofs/lesson";
import { lesson as pySets } from "./py-sets/lesson";
import { lesson as dmSets } from "./dm-sets/lesson";
import { lesson as pyFirstClass } from "./py-first-class/lesson";
import { lesson as dmFunctions } from "./dm-functions/lesson";
import { lesson as dmRelations } from "./dm-relations/lesson";
import { lesson as dmCardinality } from "./dm-cardinality/lesson";
import { lesson as pyClosures } from "./py-closures/lesson";
import { lesson as pyDecorators } from "./py-decorators/lesson";
import { lesson as dmInduction } from "./dm-induction/lesson";
import { lesson as dmRecurrences } from "./dm-recurrences/lesson";
import { lesson as dmBezout } from "./dm-bezout/lesson";
import { lesson as pyClasses } from "./py-classes/lesson";
import { lesson as pySpecialMethods } from "./py-special-methods/lesson";
import { lesson as pyInheritance } from "./py-inheritance/lesson";
import { lesson as dmCongruences } from "./dm-congruences/lesson";
import { lesson as pyGenerators } from "./py-generators/lesson";
import { lesson as pyContextManagers } from "./py-context-managers/lesson";
import { lesson as pyTyping } from "./py-typing/lesson";
import { lesson as pyPackages } from "./py-packages/lesson";
import { lesson as dmGraphs } from "./dm-graphs/lesson";
import { lesson as dmTrees } from "./dm-trees/lesson";
import { lesson as dsComplexity } from "./ds-complexity/lesson";
import { lesson as calcLimits } from "./calc-limits/lesson";
import { lesson as calcContinuity } from "./calc-continuity/lesson";
import { lesson as dsBinarySearch } from "./ds-binary-search/lesson";
import { lesson as calcDerivatives } from "./calc-derivatives/lesson";
import { lesson as calcRules } from "./calc-rules/lesson";
import { lesson as dsSorting } from "./ds-sorting/lesson";
import { lesson as dsQuicksort } from "./ds-quicksort/lesson";
import { lesson as dsRecurrences } from "./ds-recurrences/lesson";
import { lesson as dsLinkedLists } from "./ds-linked-lists/lesson";
import { lesson as dsHashTables } from "./ds-hash-tables/lesson";
import { lesson as calcChainRule } from "./calc-chain-rule/lesson";
import { lesson as calcMvt } from "./calc-mvt/lesson";
import { lesson as dsHeaps } from "./ds-heaps/lesson";
import { lesson as dsTrees } from "./ds-trees/lesson";
import { lesson as calcExtrema } from "./calc-extrema/lesson";
import { lesson as calcApproximation } from "./calc-approximation/lesson";
import { lesson as calcTaylor } from "./calc-taylor/lesson";
import { lesson as calcGradientDescent } from "./calc-gradient-descent/lesson";
import { lesson as dsGraphSearch } from "./ds-graph-search/lesson";
import { lesson as dsWeightedGraphs } from "./ds-weighted-graphs/lesson";
import { lesson as dsGreedy } from "./ds-greedy/lesson";
import { lesson as dsDynamicProgramming } from "./ds-dynamic-programming/lesson";
import { lesson as dsDpTables } from "./ds-dp-tables/lesson";
import { lesson as dsBacktracking } from "./ds-backtracking/lesson";
import { lesson as calcIntegrals } from "./calc-integrals/lesson";
import { lesson as calcFtc } from "./calc-ftc/lesson";
import { lesson as calcTechniques } from "./calc-techniques/lesson";
import { lesson as calcSeries } from "./calc-series/lesson";
import { lesson as sysBits } from "./sys-bits/lesson";
import { lesson as sysIntegers } from "./sys-integers/lesson";
import { lesson as sysBytes } from "./sys-bytes/lesson";
import { lesson as sysBinaryFormats } from "./sys-binary-formats/lesson";
import { lesson as sysC } from "./sys-c/lesson";
import { lesson as sysPointers } from "./sys-pointers/lesson";
import { lesson as sysStructs } from "./sys-structs/lesson";
import { lesson as sysMemory } from "./sys-memory/lesson";
import { lesson as sysMemoryBugs } from "./sys-memory-bugs/lesson";
import { lesson as sysCompilation } from "./sys-compilation/lesson";
import { lesson as sysVirtualMemory } from "./sys-virtual-memory/lesson";
import { lesson as sysFiles } from "./sys-files/lesson";
import { lesson as sysEnvironment } from "./sys-environment/lesson";
import { lesson as sysProcesses } from "./sys-processes/lesson";
import { lesson as laVectors } from "./la-vectors/lesson";
import { lesson as laDotProduct } from "./la-dot-product/lesson";
import { lesson as laMatrices } from "./la-matrices/lesson";
import { lesson as laMatrixMultiply } from "./la-matrix-multiply/lesson";
import { lesson as laElimination } from "./la-elimination/lesson";
import { lesson as laEliminationMatrices } from "./la-elimination-matrices/lesson";
import { lesson as laInverses } from "./la-inverses/lesson";
import { lesson as laLu } from "./la-lu/lesson";
import { lesson as laTranspose } from "./la-transpose/lesson";
import { lesson as laDeterminants } from "./la-determinants/lesson";
import { lesson as cppBasics } from "./cpp-basics/lesson";
import { lesson as cppRaii } from "./cpp-raii/lesson";
import { lesson as cppMove } from "./cpp-move/lesson";
import { lesson as cppTemplates } from "./cpp-templates/lesson";
import { lesson as cppLayout } from "./cpp-layout/lesson";
import { lesson as cppOptimiser } from "./cpp-optimiser/lesson";
import { lesson as cppUndefined } from "./cpp-undefined/lesson";
import { lesson as cppBindings } from "./cpp-bindings/lesson";
import { lesson as cppBuilds } from "./cpp-builds/lesson";
import { lesson as testDoubles } from "./test-doubles/lesson";
import { lesson as testProperties } from "./test-properties/lesson";
import { lesson as testCoverage } from "./test-coverage/lesson";
import { lesson as testDebuggers } from "./test-debuggers/lesson";
import { lesson as testProfiling } from "./test-profiling/lesson";
import { lesson as testBenchmarking } from "./test-benchmarking/lesson";
import { lesson as testLogging } from "./test-logging/lesson";
import { lesson as designAbstraction } from "./design-abstraction/lesson";
import { lesson as designReadability } from "./design-readability/lesson";
import { lesson as designContracts } from "./design-contracts/lesson";
import { lesson as designPatterns } from "./design-patterns/lesson";
import { lesson as designRefactoring } from "./design-refactoring/lesson";
import { lesson as designApis } from "./design-apis/lesson";
import { lesson as designReview } from "./design-review/lesson";
import { lesson as designDocs } from "./design-docs/lesson";
import { lesson as la2Subspaces } from "./la2-subspaces/lesson";
import { lesson as la2Bases } from "./la2-bases/lesson";
import { lesson as la2FourSubspaces } from "./la2-four-subspaces/lesson";
import { lesson as la2CompleteSolution } from "./la2-complete-solution/lesson";
import { lesson as la2ChangeOfBasis } from "./la2-change-of-basis/lesson";
import { lesson as la2Orthogonality } from "./la2-orthogonality/lesson";
import { lesson as la2LeastSquares } from "./la2-least-squares/lesson";
import { lesson as la2GramSchmidt } from "./la2-gram-schmidt/lesson";
import { lesson as la2Eigenvalues } from "./la2-eigenvalues/lesson";
import { lesson as la2Diagonalisation } from "./la2-diagonalisation/lesson";
import { lesson as la2Symmetric } from "./la2-symmetric/lesson";
import { lesson as la2Svd } from "./la2-svd/lesson";
import { lesson as la2LowRank } from "./la2-low-rank/lesson";
import { lesson as la2Pca } from "./la2-pca/lesson";
import { lesson as mvPartials } from "./mv-partials/lesson";
import { lesson as mvDifferentiability } from "./mv-differentiability/lesson";
import { lesson as mvChainRule } from "./mv-chain-rule/lesson";
import { lesson as mvHessian } from "./mv-hessian/lesson";
import { lesson as mvMatrixCalculus } from "./mv-matrix-calculus/lesson";
import { lesson as mvBackpropagation } from "./mv-backpropagation/lesson";
import { lesson as mvAutodiff } from "./mv-autodiff/lesson";
import { lesson as mvDescent } from "./mv-descent/lesson";
import { lesson as mvLagrange } from "./mv-lagrange/lesson";
import { lesson as mvIntegrals } from "./mv-integrals/lesson";
import { lesson as probSpaces } from "./prob-spaces/lesson";
import { lesson as probDiscrete } from "./prob-discrete/lesson";
import { lesson as probExpectation } from "./prob-expectation/lesson";
import { lesson as probContinuous } from "./prob-continuous/lesson";
import { lesson as probJoint } from "./prob-joint/lesson";
import { lesson as probConditionalExpectation } from "./prob-conditional-expectation/lesson";
import { lesson as probTransformations } from "./prob-transformations/lesson";
import { lesson as probLln } from "./prob-lln/lesson";
import { lesson as probClt } from "./prob-clt/lesson";
import { lesson as probMultivariateNormal } from "./prob-multivariate-normal/lesson";
import { lesson as probMarkovChains } from "./prob-markov-chains/lesson";
import { lesson as probMonteCarlo } from "./prob-monte-carlo/lesson";
import { lesson as concThreads } from "./conc-threads/lesson";
import { lesson as concLocks } from "./conc-locks/lesson";
import { lesson as concProcesses } from "./conc-processes/lesson";
import { lesson as concAsync } from "./conc-async/lesson";
import { lesson as concPatterns } from "./conc-patterns/lesson";
import { lesson as concMemoryModels } from "./conc-memory-models/lesson";
import { lesson as netLayers } from "./net-layers/lesson";
import { lesson as netHttp } from "./net-http/lesson";
import { lesson as netJavascript } from "./net-javascript/lesson";
import { lesson as netTypescript } from "./net-typescript/lesson";
import { lesson as netAsyncTs } from "./net-async-ts/lesson";
import { lesson as netServer } from "./net-server/lesson";
import { lesson as netStreaming } from "./net-streaming/lesson";
import { lesson as netAuth } from "./net-auth/lesson";
import { lesson as netPerformance } from "./net-performance/lesson";
import { lesson as sqlRelational } from "./sql-relational/lesson";
import { lesson as sqlJoins } from "./sql-joins/lesson";
import { lesson as sqlAggregation } from "./sql-aggregation/lesson";
import { lesson as sqlSubqueries } from "./sql-subqueries/lesson";
import { lesson as sqlWindows } from "./sql-windows/lesson";
import { lesson as sqlDesign } from "./sql-design/lesson";
import { lesson as sqlIndexes } from "./sql-indexes/lesson";
import { lesson as sqlPlans } from "./sql-plans/lesson";
import { lesson as sqlTransactions } from "./sql-transactions/lesson";
import { lesson as sqlPython } from "./sql-python/lesson";
import { lesson as opsGitHistory } from "./ops-git-history/lesson";
import { lesson as opsGitRecovery } from "./ops-git-recovery/lesson";
import { lesson as opsCollaboration } from "./ops-collaboration/lesson";
import { lesson as opsCi } from "./ops-ci/lesson";
import { lesson as opsCiSpeed } from "./ops-ci-speed/lesson";
import { lesson as opsImages } from "./ops-images/lesson";
import { lesson as opsContainers } from "./ops-containers/lesson";
import { lesson as opsEnvironments } from "./ops-environments/lesson";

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
  pyBooleans,
  numFractions,
  pyFloats,
  numFractionArithmetic,
  pyIndexing,
  numDecimals,
  pyMethods,
  numRatios,
  pyTypes,
  numPercentages,
  pyIf,
  algExpressions,
  pyWhile,
  algBrackets,
  pyFor,
  algEquations,
  pyLoopControl,
  algFormulas,
  pyNestedLoops,
  algInequalities,
  algSimultaneous,
  pyDef,
  fnFunctions,
  pyReturn,
  fnLinear,
  pyScope,
  fnQuadratics,
  fnPolynomials,
  fnComposition,
  pyRecursion,
  fnTransformations,
  pyLists,
  exPowers,
  pyMutation,
  exRoots,
  pyComprehensions,
  exGrowth,
  pyDicts,
  exLogarithms,
  pyTuples,
  exLogEquations,
  pyFiles,
  geoAngles,
  pyTry,
  geoArea,
  pyRaise,
  geoPythagoras,
  pyParsing,
  geoTrig,
  pyJson,
  geoUnitCircle,
  geoSimilarity,
  geoTriangles,
  geoIdentities,
  pyState,
  seqSequences,
  pyBoundaries,
  seqArithmetic,
  pyInspect,
  seqSigma,
  seqGeometric,
  pySilentBugs,
  seqLimits,
  pyPytest,
  pyRaises,
  pyParametrize,
  pyFixtures,
  pyTdd,
  cntProduct,
  cntArrange,
  cntChoose,
  probChance,
  probConditional,
  probTrials,
  probBayes,
  pyShell,
  pyPipes,
  pyCli,
  pyGit,
  pyBranches,
  pyRemotes,
  logStatements,
  logConditionals,
  logValidity,
  logDeduction,
  logQuantifiers,
  logProofs,
  pySets,
  dmSets,
  pyFirstClass,
  dmFunctions,
  dmRelations,
  dmCardinality,
  pyClosures,
  pyDecorators,
  dmInduction,
  dmRecurrences,
  dmBezout,
  pyClasses,
  pySpecialMethods,
  pyInheritance,
  dmCongruences,
  pyGenerators,
  pyContextManagers,
  pyTyping,
  pyPackages,
  dmGraphs,
  dmTrees,
  dsComplexity,
  calcLimits,
  calcContinuity,
  dsBinarySearch,
  calcDerivatives,
  calcRules,
  dsSorting,
  dsQuicksort,
  dsRecurrences,
  dsLinkedLists,
  dsHashTables,
  calcChainRule,
  calcMvt,
  dsHeaps,
  dsTrees,
  calcExtrema,
  calcApproximation,
  calcTaylor,
  calcGradientDescent,
  dsGraphSearch,
  dsWeightedGraphs,
  dsGreedy,
  dsDynamicProgramming,
  dsDpTables,
  dsBacktracking,
  calcIntegrals,
  calcFtc,
  calcTechniques,
  calcSeries,
  sysBits,
  sysIntegers,
  sysBytes,
  sysBinaryFormats,
  sysC,
  sysPointers,
  sysStructs,
  sysMemory,
  sysMemoryBugs,
  sysCompilation,
  sysVirtualMemory,
  sysProcesses,
  sysFiles,
  sysEnvironment,
  laVectors,
  laDotProduct,
  laMatrices,
  laMatrixMultiply,
  laElimination,
  laEliminationMatrices,
  laInverses,
  laLu,
  laTranspose,
  laDeterminants,
  cppBasics,
  cppRaii,
  cppMove,
  cppTemplates,
  cppLayout,
  cppOptimiser,
  cppUndefined,
  cppBindings,
  cppBuilds,
  testDoubles,
  testProperties,
  testCoverage,
  testDebuggers,
  testProfiling,
  testBenchmarking,
  testLogging,
  designAbstraction,
  designReadability,
  designContracts,
  designPatterns,
  designRefactoring,
  designApis,
  designReview,
  designDocs,
  la2Subspaces,
  la2Bases,
  la2FourSubspaces,
  la2CompleteSolution,
  la2ChangeOfBasis,
  la2Orthogonality,
  la2LeastSquares,
  la2GramSchmidt,
  la2Eigenvalues,
  la2Diagonalisation,
  la2Symmetric,
  la2Svd,
  la2LowRank,
  la2Pca,
  mvPartials,
  mvDifferentiability,
  mvChainRule,
  mvHessian,
  mvMatrixCalculus,
  mvBackpropagation,
  mvAutodiff,
  mvDescent,
  mvLagrange,
  mvIntegrals,
  probSpaces,
  probDiscrete,
  probExpectation,
  probContinuous,
  probJoint,
  probConditionalExpectation,
  probTransformations,
  probLln,
  probClt,
  probMultivariateNormal,
  probMarkovChains,
  probMonteCarlo,
  concThreads,
  concLocks,
  concProcesses,
  concAsync,
  concPatterns,
  concMemoryModels,
  meanOfAList,
  statsEstimators,
  statsMle,
  statsIntervals,
  statsTesting,
  statsComparing,
  statsRegression,
  statsBayesian,
  optNonconvex,
  infoEntropy,
  infoJoint,
  infoKl,
  infoContinuous,
  infoMutual,
  infoCoding,
  infoCompression,
  nmFloatingPoint,
  nmError,
  nmSummation,
  nmConditioning,
  nmLowPrecision,
  nmLinearSystems,
  nmIterative,
  nmOdes,
  optRegularisation,
  optDuality,
  optNewton,
  optAdaptive,
  optSgd,
  optMomentum,
  optGdAnalysis,
  optConvexity,
  statsExperiments,
  netLayers,
  netHttp,
  netJavascript,
  netTypescript,
  netAsyncTs,
  netServer,
  netStreaming,
  netAuth,
  netPerformance,
  sqlRelational,
  sqlJoins,
  sqlAggregation,
  sqlSubqueries,
  sqlWindows,
  sqlDesign,
  sqlIndexes,
  sqlPlans,
  sqlTransactions,
  sqlPython,
  opsGitHistory,
  opsGitRecovery,
  opsCollaboration,
  opsCi,
  opsCiSpeed,
  opsImages,
  opsContainers,
  opsEnvironments,
];

export const LESSONS: Record<string, LessonSpec> = Object.fromEntries(ALL.map((lesson) => [lesson.id, lesson]));

export function lessonSpec(id: string): LessonSpec | null {
  return Object.hasOwn(LESSONS, id) ? LESSONS[id] : null;
}
