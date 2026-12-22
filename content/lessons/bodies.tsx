/**
 * Every lesson's page, by lesson id. Each is one page in one flow: an idea,
 * then the questions on it, then the next idea.
 */
import type { ComponentType } from "react";
import AlgBrackets from "./alg-brackets/body";
import AlgEquations from "./alg-equations/body";
import AlgExpressions from "./alg-expressions/body";
import AlgFormulas from "./alg-formulas/body";
import AlgInequalities from "./alg-inequalities/body";
import AlgSimultaneous from "./alg-simultaneous/body";
import FnComposition from "./fn-composition/body";
import FnFunctions from "./fn-functions/body";
import FnLinear from "./fn-linear/body";
import FnQuadratics from "./fn-quadratics/body";
import FnPolynomials from "./fn-polynomials/body";
import FnTransformations from "./fn-transformations/body";
import MeanOfAList from "./mean-of-a-list/body";
import StatsEstimators from "./stats-estimators/body";
import StatsMle from "./stats-mle/body";
import StatsIntervals from "./stats-intervals/body";
import StatsTesting from "./stats-testing/body";
import StatsComparing from "./stats-comparing/body";
import StatsRegression from "./stats-regression/body";
import StatsBayesian from "./stats-bayesian/body";
import StatsExperiments from "./stats-experiments/body";
import OptConvexity from "./opt-convexity/body";
import OptGdAnalysis from "./opt-gd-analysis/body";
import OptMomentum from "./opt-momentum/body";
import OptSgd from "./opt-sgd/body";
import OptAdaptive from "./opt-adaptive/body";
import OptNewton from "./opt-newton/body";
import OptDuality from "./opt-duality/body";
import OptRegularisation from "./opt-regularisation/body";
import OptNonconvex from "./opt-nonconvex/body";
import InfoEntropy from "./info-entropy/body";
import InfoJoint from "./info-joint/body";
import InfoKl from "./info-kl/body";
import InfoContinuous from "./info-continuous/body";
import InfoMutual from "./info-mutual/body";
import InfoCoding from "./info-coding/body";
import InfoCompression from "./info-compression/body";
import NmFloatingPoint from "./nm-floating-point/body";
import NmError from "./nm-error/body";
import NmSummation from "./nm-summation/body";
import NmConditioning from "./nm-conditioning/body";
import NmLowPrecision from "./nm-low-precision/body";
import NmLinearSystems from "./nm-linear-systems/body";
import NmIterative from "./nm-iterative/body";
import NmOdes from "./nm-odes/body";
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
import PyDef from "./py-def/body";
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
import PyRecursion from "./py-recursion/body";
import PyReturn from "./py-return/body";
import PyScope from "./py-scope/body";
import PyText from "./py-text/body";
import PyTypes from "./py-types/body";
import PyVariables from "./py-variables/body";
import PyWhile from "./py-while/body";
import ExLogEquations from "./ex-log-equations/body";
import PyTuples from "./py-tuples/body";
import ExLogarithms from "./ex-logarithms/body";
import PyDicts from "./py-dicts/body";
import ExGrowth from "./ex-growth/body";
import PyComprehensions from "./py-comprehensions/body";
import ExRoots from "./ex-roots/body";
import PyMutation from "./py-mutation/body";
import ExPowers from "./ex-powers/body";
import PyLists from "./py-lists/body";
import PyFiles from "./py-files/body";
import PyTry from "./py-try/body";
import PyRaise from "./py-raise/body";
import PyParsing from "./py-parsing/body";
import PyJson from "./py-json/body";
import GeoAngles from "./geo-angles/body";
import GeoArea from "./geo-area/body";
import GeoPythagoras from "./geo-pythagoras/body";
import GeoTrig from "./geo-trig/body";
import GeoUnitCircle from "./geo-unit-circle/body";
import GeoSimilarity from "./geo-similarity/body";
import GeoTriangles from "./geo-triangles/body";
import GeoIdentities from "./geo-identities/body";
import PyState from "./py-state/body";
import SeqSequences from "./seq-sequences/body";
import PyBoundaries from "./py-boundaries/body";
import SeqArithmetic from "./seq-arithmetic/body";
import PyInspect from "./py-inspect/body";
import SeqSigma from "./seq-sigma/body";
import SeqGeometric from "./seq-geometric/body";
import PySilentBugs from "./py-silent-bugs/body";
import SeqLimits from "./seq-limits/body";
import PyPytest from "./py-pytest/body";
import PyRaises from "./py-raises/body";
import PyParametrize from "./py-parametrize/body";
import PyFixtures from "./py-fixtures/body";
import PyTdd from "./py-tdd/body";
import CntProduct from "./cnt-product/body";
import CntArrange from "./cnt-arrange/body";
import CntChoose from "./cnt-choose/body";
import ProbChance from "./prob-chance/body";
import ProbConditional from "./prob-conditional/body";
import ProbTrials from "./prob-trials/body";
import ProbBayes from "./prob-bayes/body";
import PyShell from "./py-shell/body";
import PyPipes from "./py-pipes/body";
import PyCli from "./py-cli/body";
import PyGit from "./py-git/body";
import PyBranches from "./py-branches/body";
import PyRemotes from "./py-remotes/body";
import LogStatements from "./log-statements/body";
import LogConditionals from "./log-conditionals/body";
import LogValidity from "./log-validity/body";
import LogDeduction from "./log-deduction/body";
import LogQuantifiers from "./log-quantifiers/body";
import LogProofs from "./log-proofs/body";
import PySets from "./py-sets/body";
import DmSets from "./dm-sets/body";
import PyFirstClass from "./py-first-class/body";
import DmFunctions from "./dm-functions/body";
import DmRelations from "./dm-relations/body";
import DmCardinality from "./dm-cardinality/body";
import PyClosures from "./py-closures/body";
import PyDecorators from "./py-decorators/body";
import DmInduction from "./dm-induction/body";
import DmRecurrences from "./dm-recurrences/body";
import DmBezout from "./dm-bezout/body";
import PyClasses from "./py-classes/body";
import PySpecialMethods from "./py-special-methods/body";
import PyInheritance from "./py-inheritance/body";
import DmCongruences from "./dm-congruences/body";
import PyGenerators from "./py-generators/body";
import PyContextManagers from "./py-context-managers/body";
import PyTyping from "./py-typing/body";
import PyPackages from "./py-packages/body";
import DmGraphs from "./dm-graphs/body";
import DmTrees from "./dm-trees/body";
import DsComplexity from "./ds-complexity/body";
import CalcLimits from "./calc-limits/body";
import CalcContinuity from "./calc-continuity/body";
import DsBinarySearch from "./ds-binary-search/body";
import CalcDerivatives from "./calc-derivatives/body";
import CalcRules from "./calc-rules/body";
import DsSorting from "./ds-sorting/body";
import DsQuicksort from "./ds-quicksort/body";
import DsRecurrences from "./ds-recurrences/body";
import DsLinkedLists from "./ds-linked-lists/body";
import DsHashTables from "./ds-hash-tables/body";
import CalcChainRule from "./calc-chain-rule/body";
import CalcMvt from "./calc-mvt/body";
import DsHeaps from "./ds-heaps/body";
import DsTrees from "./ds-trees/body";
import CalcExtrema from "./calc-extrema/body";
import CalcApproximation from "./calc-approximation/body";
import CalcTaylor from "./calc-taylor/body";
import CalcGradientDescent from "./calc-gradient-descent/body";
import DsGraphSearch from "./ds-graph-search/body";
import DsWeightedGraphs from "./ds-weighted-graphs/body";
import DsGreedy from "./ds-greedy/body";
import DsDynamicProgramming from "./ds-dynamic-programming/body";
import DsDpTables from "./ds-dp-tables/body";
import DsBacktracking from "./ds-backtracking/body";
import CalcIntegrals from "./calc-integrals/body";
import CalcFtc from "./calc-ftc/body";
import CalcTechniques from "./calc-techniques/body";
import CalcSeries from "./calc-series/body";
import SysBits from "./sys-bits/body";
import SysIntegers from "./sys-integers/body";
import SysBytes from "./sys-bytes/body";
import SysBinaryFormats from "./sys-binary-formats/body";
import SysC from "./sys-c/body";
import SysPointers from "./sys-pointers/body";
import SysStructs from "./sys-structs/body";
import SysMemory from "./sys-memory/body";
import SysMemoryBugs from "./sys-memory-bugs/body";
import SysCompilation from "./sys-compilation/body";
import SysVirtualMemory from "./sys-virtual-memory/body";
import SysFiles from "./sys-files/body";
import SysEnvironment from "./sys-environment/body";
import SysProcesses from "./sys-processes/body";
import LaVectors from "./la-vectors/body";
import LaDotProduct from "./la-dot-product/body";
import LaMatrices from "./la-matrices/body";
import LaMatrixMultiply from "./la-matrix-multiply/body";
import LaElimination from "./la-elimination/body";
import LaEliminationMatrices from "./la-elimination-matrices/body";
import LaInverses from "./la-inverses/body";
import LaLu from "./la-lu/body";
import LaTranspose from "./la-transpose/body";
import LaDeterminants from "./la-determinants/body";
import CppBasics from "./cpp-basics/body";
import CppRaii from "./cpp-raii/body";
import CppMove from "./cpp-move/body";
import CppTemplates from "./cpp-templates/body";
import CppLayout from "./cpp-layout/body";
import CppOptimiser from "./cpp-optimiser/body";
import CppUndefined from "./cpp-undefined/body";
import CppBindings from "./cpp-bindings/body";
import CppBuilds from "./cpp-builds/body";
import TestDoubles from "./test-doubles/body";
import TestProperties from "./test-properties/body";
import TestCoverage from "./test-coverage/body";
import TestDebuggers from "./test-debuggers/body";
import TestProfiling from "./test-profiling/body";
import TestBenchmarking from "./test-benchmarking/body";
import TestLogging from "./test-logging/body";
import DesignAbstraction from "./design-abstraction/body";
import DesignReadability from "./design-readability/body";
import DesignContracts from "./design-contracts/body";
import DesignPatterns from "./design-patterns/body";
import DesignRefactoring from "./design-refactoring/body";
import DesignApis from "./design-apis/body";
import DesignReview from "./design-review/body";
import DesignDocs from "./design-docs/body";
import La2Subspaces from "./la2-subspaces/body";
import La2Bases from "./la2-bases/body";
import La2FourSubspaces from "./la2-four-subspaces/body";
import La2CompleteSolution from "./la2-complete-solution/body";
import La2ChangeOfBasis from "./la2-change-of-basis/body";
import La2Orthogonality from "./la2-orthogonality/body";
import La2LeastSquares from "./la2-least-squares/body";
import La2GramSchmidt from "./la2-gram-schmidt/body";
import La2Eigenvalues from "./la2-eigenvalues/body";
import La2Diagonalisation from "./la2-diagonalisation/body";
import La2Symmetric from "./la2-symmetric/body";
import La2Svd from "./la2-svd/body";
import La2LowRank from "./la2-low-rank/body";
import La2Pca from "./la2-pca/body";
import MvPartials from "./mv-partials/body";
import MvDifferentiability from "./mv-differentiability/body";
import MvChainRule from "./mv-chain-rule/body";
import MvHessian from "./mv-hessian/body";
import MvMatrixCalculus from "./mv-matrix-calculus/body";
import MvBackpropagation from "./mv-backpropagation/body";
import MvAutodiff from "./mv-autodiff/body";
import MvDescent from "./mv-descent/body";
import MvLagrange from "./mv-lagrange/body";
import MvIntegrals from "./mv-integrals/body";
import ProbSpaces from "./prob-spaces/body";
import ProbDiscrete from "./prob-discrete/body";
import ProbExpectation from "./prob-expectation/body";
import ProbContinuous from "./prob-continuous/body";
import ProbJoint from "./prob-joint/body";
import ProbConditionalExpectation from "./prob-conditional-expectation/body";
import ProbTransformations from "./prob-transformations/body";
import ProbLln from "./prob-lln/body";
import ProbClt from "./prob-clt/body";
import ProbMultivariateNormal from "./prob-multivariate-normal/body";
import ProbMarkovChains from "./prob-markov-chains/body";
import ProbMonteCarlo from "./prob-monte-carlo/body";
import ConcThreads from "./conc-threads/body";
import ConcLocks from "./conc-locks/body";
import ConcProcesses from "./conc-processes/body";
import ConcAsync from "./conc-async/body";
import ConcPatterns from "./conc-patterns/body";
import ConcMemoryModels from "./conc-memory-models/body";
import NetLayers from "./net-layers/body";
import NetHttp from "./net-http/body";
import NetJavascript from "./net-javascript/body";
import NetTypescript from "./net-typescript/body";
import NetAsyncTs from "./net-async-ts/body";
import NetServer from "./net-server/body";
import NetStreaming from "./net-streaming/body";
import NetAuth from "./net-auth/body";
import NetPerformance from "./net-performance/body";
import SqlRelational from "./sql-relational/body";
import SqlJoins from "./sql-joins/body";
import SqlAggregation from "./sql-aggregation/body";
import SqlSubqueries from "./sql-subqueries/body";
import SqlWindows from "./sql-windows/body";
import SqlDesign from "./sql-design/body";
import SqlIndexes from "./sql-indexes/body";
import SqlPlans from "./sql-plans/body";
import SqlTransactions from "./sql-transactions/body";
import SqlPython from "./sql-python/body";
import OpsGitHistory from "./ops-git-history/body";
import OpsGitRecovery from "./ops-git-recovery/body";
import OpsCollaboration from "./ops-collaboration/body";
import OpsCi from "./ops-ci/body";
import OpsCiSpeed from "./ops-ci-speed/body";
import OpsImages from "./ops-images/body";
import OpsContainers from "./ops-containers/body";
import OpsEnvironments from "./ops-environments/body";

export const BODIES: Record<string, ComponentType> = {
  "alg-brackets": AlgBrackets,
  "alg-equations": AlgEquations,
  "alg-expressions": AlgExpressions,
  "alg-formulas": AlgFormulas,
  "alg-inequalities": AlgInequalities,
  "alg-simultaneous": AlgSimultaneous,
  "fn-composition": FnComposition,
  "fn-functions": FnFunctions,
  "fn-linear": FnLinear,
  "fn-quadratics": FnQuadratics,
  "fn-polynomials": FnPolynomials,
  "fn-transformations": FnTransformations,
  "mean-of-a-list": MeanOfAList,
  "stats-estimators": StatsEstimators,
  "stats-mle": StatsMle,
  "stats-intervals": StatsIntervals,
  "stats-testing": StatsTesting,
  "stats-comparing": StatsComparing,
  "stats-regression": StatsRegression,
  "stats-bayesian": StatsBayesian,
  "stats-experiments": StatsExperiments,
  "opt-convexity": OptConvexity,
  "opt-gd-analysis": OptGdAnalysis,
  "opt-momentum": OptMomentum,
  "opt-sgd": OptSgd,
  "opt-adaptive": OptAdaptive,
  "opt-newton": OptNewton,
  "opt-duality": OptDuality,
  "opt-regularisation": OptRegularisation,
  "opt-nonconvex": OptNonconvex,
  "info-entropy": InfoEntropy,
  "info-joint": InfoJoint,
  "info-kl": InfoKl,
  "info-continuous": InfoContinuous,
  "info-mutual": InfoMutual,
  "info-coding": InfoCoding,
  "info-compression": InfoCompression,
  "nm-floating-point": NmFloatingPoint,
  "nm-error": NmError,
  "nm-summation": NmSummation,
  "nm-conditioning": NmConditioning,
  "nm-low-precision": NmLowPrecision,
  "nm-linear-systems": NmLinearSystems,
  "nm-iterative": NmIterative,
  "nm-odes": NmOdes,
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
  "py-def": PyDef,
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
  "py-recursion": PyRecursion,
  "py-return": PyReturn,
  "py-scope": PyScope,
  "py-text": PyText,
  "py-types": PyTypes,
  "py-variables": PyVariables,
  "py-while": PyWhile,
  "py-lists": PyLists,
  "ex-powers": ExPowers,
  "py-mutation": PyMutation,
  "ex-roots": ExRoots,
  "py-comprehensions": PyComprehensions,
  "ex-growth": ExGrowth,
  "py-dicts": PyDicts,
  "ex-logarithms": ExLogarithms,
  "py-tuples": PyTuples,
  "ex-log-equations": ExLogEquations,
  "py-files": PyFiles,
  "py-try": PyTry,
  "py-raise": PyRaise,
  "py-parsing": PyParsing,
  "py-json": PyJson,
  "geo-angles": GeoAngles,
  "geo-area": GeoArea,
  "geo-pythagoras": GeoPythagoras,
  "geo-trig": GeoTrig,
  "geo-unit-circle": GeoUnitCircle,
  "geo-similarity": GeoSimilarity,
  "geo-triangles": GeoTriangles,
  "geo-identities": GeoIdentities,
  "py-state": PyState,
  "seq-sequences": SeqSequences,
  "py-boundaries": PyBoundaries,
  "seq-arithmetic": SeqArithmetic,
  "py-inspect": PyInspect,
  "seq-sigma": SeqSigma,
  "seq-geometric": SeqGeometric,
  "py-silent-bugs": PySilentBugs,
  "seq-limits": SeqLimits,
  "py-pytest": PyPytest,
  "py-raises": PyRaises,
  "py-parametrize": PyParametrize,
  "py-fixtures": PyFixtures,
  "py-tdd": PyTdd,
  "cnt-product": CntProduct,
  "cnt-arrange": CntArrange,
  "cnt-choose": CntChoose,
  "prob-chance": ProbChance,
  "prob-conditional": ProbConditional,
  "prob-trials": ProbTrials,
  "prob-bayes": ProbBayes,
  "py-shell": PyShell,
  "py-pipes": PyPipes,
  "py-cli": PyCli,
  "py-git": PyGit,
  "py-branches": PyBranches,
  "py-remotes": PyRemotes,
  "log-statements": LogStatements,
  "log-conditionals": LogConditionals,
  "log-validity": LogValidity,
  "log-deduction": LogDeduction,
  "log-quantifiers": LogQuantifiers,
  "log-proofs": LogProofs,
  "py-sets": PySets,
  "dm-sets": DmSets,
  "py-first-class": PyFirstClass,
  "dm-functions": DmFunctions,
  "dm-relations": DmRelations,
  "dm-cardinality": DmCardinality,
  "py-closures": PyClosures,
  "py-decorators": PyDecorators,
  "dm-induction": DmInduction,
  "dm-recurrences": DmRecurrences,
  "dm-bezout": DmBezout,
  "py-classes": PyClasses,
  "py-special-methods": PySpecialMethods,
  "py-inheritance": PyInheritance,
  "dm-congruences": DmCongruences,
  "py-generators": PyGenerators,
  "py-context-managers": PyContextManagers,
  "py-typing": PyTyping,
  "py-packages": PyPackages,
  "dm-graphs": DmGraphs,
  "dm-trees": DmTrees,
  "ds-complexity": DsComplexity,
  "calc-limits": CalcLimits,
  "calc-continuity": CalcContinuity,
  "ds-binary-search": DsBinarySearch,
  "calc-derivatives": CalcDerivatives,
  "calc-rules": CalcRules,
  "ds-sorting": DsSorting,
  "ds-quicksort": DsQuicksort,
  "ds-recurrences": DsRecurrences,
  "ds-linked-lists": DsLinkedLists,
  "ds-hash-tables": DsHashTables,
  "calc-chain-rule": CalcChainRule,
  "calc-mvt": CalcMvt,
  "ds-heaps": DsHeaps,
  "ds-trees": DsTrees,
  "calc-extrema": CalcExtrema,
  "calc-approximation": CalcApproximation,
  "calc-taylor": CalcTaylor,
  "calc-gradient-descent": CalcGradientDescent,
  "ds-graph-search": DsGraphSearch,
  "ds-weighted-graphs": DsWeightedGraphs,
  "ds-greedy": DsGreedy,
  "ds-dynamic-programming": DsDynamicProgramming,
  "ds-dp-tables": DsDpTables,
  "ds-backtracking": DsBacktracking,
  "calc-integrals": CalcIntegrals,
  "calc-ftc": CalcFtc,
  "calc-techniques": CalcTechniques,
  "calc-series": CalcSeries,
  "sys-bits": SysBits,
  "sys-integers": SysIntegers,
  "sys-bytes": SysBytes,
  "sys-binary-formats": SysBinaryFormats,
  "sys-c": SysC,
  "sys-pointers": SysPointers,
  "sys-structs": SysStructs,
  "sys-memory": SysMemory,
  "sys-memory-bugs": SysMemoryBugs,
  "sys-compilation": SysCompilation,
  "sys-virtual-memory": SysVirtualMemory,
  "sys-processes": SysProcesses,
  "sys-files": SysFiles,
  "sys-environment": SysEnvironment,
  "la-vectors": LaVectors,
  "la-dot-product": LaDotProduct,
  "la-matrices": LaMatrices,
  "la-matrix-multiply": LaMatrixMultiply,
  "la-elimination": LaElimination,
  "la-elimination-matrices": LaEliminationMatrices,
  "la-inverses": LaInverses,
  "la-lu": LaLu,
  "la-transpose": LaTranspose,
  "la-determinants": LaDeterminants,
  "cpp-basics": CppBasics,
  "cpp-raii": CppRaii,
  "cpp-move": CppMove,
  "cpp-templates": CppTemplates,
  "cpp-layout": CppLayout,
  "cpp-optimiser": CppOptimiser,
  "cpp-undefined": CppUndefined,
  "cpp-bindings": CppBindings,
  "cpp-builds": CppBuilds,
  "test-doubles": TestDoubles,
  "test-properties": TestProperties,
  "test-coverage": TestCoverage,
  "test-debuggers": TestDebuggers,
  "test-profiling": TestProfiling,
  "test-benchmarking": TestBenchmarking,
  "test-logging": TestLogging,
  "design-abstraction": DesignAbstraction,
  "design-readability": DesignReadability,
  "design-contracts": DesignContracts,
  "design-patterns": DesignPatterns,
  "design-refactoring": DesignRefactoring,
  "design-apis": DesignApis,
  "design-review": DesignReview,
  "design-docs": DesignDocs,
  "la2-subspaces": La2Subspaces,
  "la2-bases": La2Bases,
  "la2-four-subspaces": La2FourSubspaces,
  "la2-complete-solution": La2CompleteSolution,
  "la2-change-of-basis": La2ChangeOfBasis,
  "la2-orthogonality": La2Orthogonality,
  "la2-least-squares": La2LeastSquares,
  "la2-gram-schmidt": La2GramSchmidt,
  "la2-eigenvalues": La2Eigenvalues,
  "la2-diagonalisation": La2Diagonalisation,
  "la2-symmetric": La2Symmetric,
  "la2-svd": La2Svd,
  "la2-low-rank": La2LowRank,
  "la2-pca": La2Pca,
  "mv-partials": MvPartials,
  "mv-differentiability": MvDifferentiability,
  "mv-chain-rule": MvChainRule,
  "mv-hessian": MvHessian,
  "mv-matrix-calculus": MvMatrixCalculus,
  "mv-backpropagation": MvBackpropagation,
  "mv-autodiff": MvAutodiff,
  "mv-descent": MvDescent,
  "mv-lagrange": MvLagrange,
  "mv-integrals": MvIntegrals,
  "prob-spaces": ProbSpaces,
  "prob-discrete": ProbDiscrete,
  "prob-expectation": ProbExpectation,
  "prob-continuous": ProbContinuous,
  "prob-joint": ProbJoint,
  "prob-conditional-expectation": ProbConditionalExpectation,
  "prob-transformations": ProbTransformations,
  "prob-lln": ProbLln,
  "prob-clt": ProbClt,
  "prob-multivariate-normal": ProbMultivariateNormal,
  "prob-markov-chains": ProbMarkovChains,
  "prob-monte-carlo": ProbMonteCarlo,
  "conc-threads": ConcThreads,
  "conc-locks": ConcLocks,
  "conc-processes": ConcProcesses,
  "conc-async": ConcAsync,
  "conc-patterns": ConcPatterns,
  "conc-memory-models": ConcMemoryModels,
  "net-layers": NetLayers,
  "net-http": NetHttp,
  "net-javascript": NetJavascript,
  "net-typescript": NetTypescript,
  "net-async-ts": NetAsyncTs,
  "net-server": NetServer,
  "net-streaming": NetStreaming,
  "net-auth": NetAuth,
  "net-performance": NetPerformance,
  "sql-relational": SqlRelational,
  "sql-joins": SqlJoins,
  "sql-aggregation": SqlAggregation,
  "sql-subqueries": SqlSubqueries,
  "sql-windows": SqlWindows,
  "sql-design": SqlDesign,
  "sql-indexes": SqlIndexes,
  "sql-plans": SqlPlans,
  "sql-transactions": SqlTransactions,
  "sql-python": SqlPython,
  "ops-git-history": OpsGitHistory,
  "ops-git-recovery": OpsGitRecovery,
  "ops-collaboration": OpsCollaboration,
  "ops-ci": OpsCi,
  "ops-ci-speed": OpsCiSpeed,
  "ops-images": OpsImages,
  "ops-containers": OpsContainers,
  "ops-environments": OpsEnvironments,
};
