"use client";

/**
 * Every visual a lesson places, each loaded on its own when a lesson
 * shows it. A lesson's body imports its visuals from here rather than
 * from their own files: a client component a server component imports
 * plainly goes into the script of every lesson's page, so every lesson
 * would download every other lesson's visuals. Through next/dynamic each
 * is a chunk of its own, still drawn on the server, so the page shows it
 * at once and nothing moves when its script arrives.
 * `tests/unit/lesson-text.test.tsx` checks the bodies import them from
 * here, and that each name here is the visual of the same name.
 */
import dynamic from "next/dynamic";

export const ApproxBand = dynamic(() => import("./approx-band").then((m) => m.ApproxBand));
export const AreaModel = dynamic(() => import("./area-model").then((m) => m.AreaModel));
export const AreaSoFar = dynamic(() => import("./area-so-far").then((m) => m.AreaSoFar));
export const ArgumentMatcher = dynamic(() => import("./argument-matcher").then((m) => m.ArgumentMatcher));
export const ArgvSplit = dynamic(() => import("./argv-split").then((m) => m.ArgvSplit));
export const ArrowDiagram = dynamic(() => import("./arrow-diagram").then((m) => m.ArrowDiagram));
export const BalanceSolver = dynamic(() => import("./balance-solver").then((m) => m.BalanceSolver));
export const BayesSquare = dynamic(() => import("./bayes-square").then((m) => m.BayesSquare));
export const BinomialBars = dynamic(() => import("./binomial-bars").then((m) => m.BinomialBars));
export const BitLab = dynamic(() => import("./bit-lab").then((m) => m.BitLab));
export const BitToggles = dynamic(() => import("./bit-toggles").then((m) => m.BitToggles));
export const BranchGraph = dynamic(() => import("./branch-graph").then((m) => m.BranchGraph));
export const BranchPicker = dynamic(() => import("./branch-picker").then((m) => m.BranchPicker));
export const BreakContinue = dynamic(() => import("./break-continue").then((m) => m.BreakContinue));
export const BuildSteps = dynamic(() => import("./build-steps").then((m) => m.BuildSteps));
export const ByteView = dynamic(() => import("./byte-view").then((m) => m.ByteView));
export const CallMaker = dynamic(() => import("./call-maker").then((m) => m.CallMaker));
export const CallStack = dynamic(() => import("./call-stack").then((m) => m.CallStack));
export const CartTests = dynamic(() => import("./cart-tests").then((m) => m.CartTests));
export const CaseTable = dynamic(() => import("./case-table").then((m) => m.CaseTable));
export const ChainGraph = dynamic(() => import("./chain-graph").then((m) => m.ChainGraph));
export const ChoiceGrid = dynamic(() => import("./choice-grid").then((m) => m.ChoiceGrid));
export const ClosingIn = dynamic(() => import("./closing-in").then((m) => m.ClosingIn));
export const CompoundGrowth = dynamic(() => import("./compound-growth").then((m) => m.CompoundGrowth));
export const CompoundToE = dynamic(() => import("./compound-to-e").then((m) => m.CompoundToE));
export const ComprehensionBuilder = dynamic(() =>
  import("./comprehension-builder").then((m) => m.ComprehensionBuilder),
);
export const CurveShape = dynamic(() => import("./curve-shape").then((m) => m.CurveShape));
export const DecoratorTrace = dynamic(() => import("./decorator-trace").then((m) => m.DecoratorTrace));
export const DefaultList = dynamic(() => import("./default-list").then((m) => m.DefaultList));
export const DescriptorTable = dynamic(() => import("./descriptor-table").then((m) => m.DescriptorTable));
export const DescentSteps = dynamic(() => import("./descent-steps").then((m) => m.DescentSteps));
export const DeterminantArea = dynamic(() => import("./determinant-area").then((m) => m.DeterminantArea));
export const DiceGiven = dynamic(() => import("./dice-grid").then((m) => m.DiceGiven));
export const DiceUnion = dynamic(() => import("./dice-grid").then((m) => m.DiceUnion));
export const DiscriminantExplorer = dynamic(() =>
  import("./discriminant-explorer").then((m) => m.DiscriminantExplorer),
);
export const DistanceLine = dynamic(() => import("./distance-line").then((m) => m.DistanceLine));
export const DivisionPosts = dynamic(() => import("./division-posts").then((m) => m.DivisionPosts));
export const EliminationSteps = dynamic(() => import("./elimination-steps").then((m) => m.EliminationSteps));
export const EpsilonDelta = dynamic(() => import("./epsilon-delta").then((m) => m.EpsilonDelta));
export const EquivalenceChecker = dynamic(() => import("./equivalence-checker").then((m) => m.EquivalenceChecker));
export const ErrorTravel = dynamic(() => import("./error-travel").then((m) => m.ErrorTravel));
export const EuclidTable = dynamic(() => import("./euclid-table").then((m) => m.EuclidTable));
export const ExpandGrid = dynamic(() => import("./expand-grid").then((m) => m.ExpandGrid));
export const ExponentialExplorer = dynamic(() => import("./exponential-explorer").then((m) => m.ExponentialExplorer));
export const FairShares = dynamic(() => import("./fair-shares").then((m) => m.FairShares));
export const FileWriter = dynamic(() => import("./file-writer").then((m) => m.FileWriter));
export const FlipLine = dynamic(() => import("./flip-line").then((m) => m.FlipLine));
export const FloatInspector = dynamic(() => import("./float-inspector").then((m) => m.FloatInspector));
export const EquivalentFractions = dynamic(() => import("./fraction-bars").then((m) => m.EquivalentFractions));
export const FractionCancel = dynamic(() => import("./fraction-cancel").then((m) => m.FractionCancel));
export const FractionSum = dynamic(() => import("./fraction-sum").then((m) => m.FractionSum));
export const FrameStepper = dynamic(() => import("./frame-stepper").then((m) => m.FrameStepper));
export const FunctionMachines = dynamic(() => import("./function-machines").then((m) => m.FunctionMachines));
export const FunctionPlot = dynamic(() => import("./function-plot").then((m) => m.FunctionPlot));
export const GeometricTerms = dynamic(() => import("./geometric-terms").then((m) => m.GeometricTerms));
export const GitStages = dynamic(() => import("./git-stages").then((m) => m.GitStages));
export const GraphBuilder = dynamic(() => import("./graph-builder").then((m) => m.GraphBuilder));
export const GraphSearchSteps = dynamic(() => import("./graph-search").then((m) => m.GraphSearchSteps));
export const GraphTransformer = dynamic(() => import("./graph-transformer").then((m) => m.GraphTransformer));
export const GridReader = dynamic(() => import("./grid-reader").then((m) => m.GridReader));
export const HalvingSearch = dynamic(() => import("./halving-search").then((m) => m.HalvingSearch));
export const HeapTree = dynamic(() => import("./heap-tree").then((m) => m.HeapTree));
export const InductionChain = dynamic(() => import("./induction-chain").then((m) => m.InductionChain));
export const JsonMirror = dynamic(() => import("./json-mirror").then((m) => m.JsonMirror));
export const LoopClosures = dynamic(() => import("./loop-closures").then((m) => m.LoopClosures));
export const AttributeLookup = dynamic(() => import("./attribute-lookup").then((m) => m.AttributeLookup));
export const MethodOrder = dynamic(() => import("./method-order").then((m) => m.MethodOrder));
export const WithTrace = dynamic(() => import("./with-trace").then((m) => m.WithTrace));
export const TypeCheck = dynamic(() => import("./type-check").then((m) => m.TypeCheck));
export const ImportTrace = dynamic(() => import("./import-trace").then((m) => m.ImportTrace));
export const LazyPipeline = dynamic(() => import("./lazy-pipeline").then((m) => m.LazyPipeline));
export const LikeTerms = dynamic(() => import("./like-terms").then((m) => m.LikeTerms));
export const LineExplorer = dynamic(() => import("./line-explorer").then((m) => m.LineExplorer));
export const LineParser = dynamic(() => import("./line-parser").then((m) => m.LineParser));
export const LineStop = dynamic(() => import("./line-stop").then((m) => m.LineStop));
export const ListSlicer = dynamic(() => import("./list-slicer").then((m) => m.ListSlicer));
export const LogAxes = dynamic(() => import("./log-axes").then((m) => m.LogAxes));
export const LogMirror = dynamic(() => import("./log-mirror").then((m) => m.LogMirror));
export const LogicTable = dynamic(() => import("./logic-table").then((m) => m.LogicTable));
export const LongDivision = dynamic(() => import("./long-division").then((m) => m.LongDivision));
export const LoopBounds = dynamic(() => import("./loop-bounds").then((m) => m.LoopBounds));
export const LoopTrace = dynamic(() => import("./loop-trace").then((m) => m.LoopTrace));
export const LuSteps = dynamic(() => import("./lu-steps").then((m) => m.LuSteps));
export const MatrixMap = dynamic(() => import("./matrix-map").then((m) => m.MatrixMap));
export const MeanValue = dynamic(() => import("./mean-value").then((m) => m.MeanValue));
export const MethodChain = dynamic(() => import("./method-chain").then((m) => m.MethodChain));
export const MutantTable = dynamic(() => import("./mutant-table").then((m) => m.MutantTable));
export const NameSharing = dynamic(() => import("./name-sharing").then((m) => m.NameSharing));
export const NameTrace = dynamic(() => import("./name-trace").then((m) => m.NameTrace));
export const NewtonSteps = dynamic(() => import("./newton-steps").then((m) => m.NewtonSteps));
export const NumberLine = dynamic(() => import("./number-line").then((m) => m.NumberLine));
export const OperatorExplorer = dynamic(() => import("./operator-explorer").then((m) => m.OperatorExplorer));
export const OrderMaker = dynamic(() => import("./order-maker").then((m) => m.OrderMaker));
export const PageTable = dynamic(() => import("./page-table").then((m) => m.PageTable));
export const PairFinder = dynamic(() => import("./pair-finder").then((m) => m.PairFinder));
export const PairSum = dynamic(() => import("./pair-sum").then((m) => m.PairSum));
export const ParabolaExplorer = dynamic(() => import("./parabola-explorer").then((m) => m.ParabolaExplorer));
export const PartialSums = dynamic(() => import("./partial-sums").then((m) => m.PartialSums));
export const PascalTriangle = dynamic(() => import("./pascal-triangle").then((m) => m.PascalTriangle));
export const PassGrid = dynamic(() => import("./pass-grid").then((m) => m.PassGrid));
export const PathSearch = dynamic(() => import("./path-search").then((m) => m.PathSearch));
export const PerpendicularTurn = dynamic(() => import("./perpendicular-turn").then((m) => m.PerpendicularTurn));
export const PipeStages = dynamic(() => import("./pipe-stages").then((m) => m.PipeStages));
export const PointerMemory = dynamic(() => import("./pointer-memory").then((m) => m.PointerMemory));
export const PolygonFan = dynamic(() => import("./polygon-fan").then((m) => m.PolygonFan));
export const PolynomialRoots = dynamic(() => import("./polynomial-roots").then((m) => m.PolynomialRoots));
export const PowerLadder = dynamic(() => import("./power-ladder").then((m) => m.PowerLadder));
export const PrimeSieve = dynamic(() => import("./prime-sieve").then((m) => m.PrimeSieve));
export const PrintProbe = dynamic(() => import("./print-probe").then((m) => m.PrintProbe));
export const ProcessTable = dynamic(() => import("./process-table").then((m) => m.ProcessTable));
export const ProductRuleArea = dynamic(() => import("./product-rule-area").then((m) => m.ProductRuleArea));
export const ProgramStepper = dynamic(() => import("./program-stepper").then((m) => m.ProgramStepper));
export const ProofStepper = dynamic(() => import("./proof-stepper").then((m) => m.ProofStepper));
export const PytestReport = dynamic(() => import("./pytest-report").then((m) => m.PytestReport));
export const QuantifierGrid = dynamic(() => import("./quantifier-grid").then((m) => m.QuantifierGrid));
export const RangeExplorer = dynamic(() => import("./range-explorer").then((m) => m.RangeExplorer));
export const RatioSplitter = dynamic(() => import("./ratio-splitter").then((m) => m.RatioSplitter));
export const RemoteSync = dynamic(() => import("./remote-sync").then((m) => m.RemoteSync));
export const ReturnTracer = dynamic(() => import("./return-tracer").then((m) => m.ReturnTracer));
export const RiemannSums = dynamic(() => import("./riemann-sums").then((m) => m.RiemannSums));
export const RightTriangle = dynamic(() => import("./right-triangle").then((m) => m.RightTriangle));
export const RootSteps = dynamic(() => import("./root-steps").then((m) => m.RootSteps));
export const RoundingTools = dynamic(() => import("./rounding-tools").then((m) => m.RoundingTools));
export const SanitiserReport = dynamic(() => import("./sanitiser-report").then((m) => m.SanitiserReport));
export const ScaleCopy = dynamic(() => import("./scale-copy").then((m) => m.ScaleCopy));
export const SearchSteps = dynamic(() => import("./search-steps").then((m) => m.SearchSteps));
export const SecantTangent = dynamic(() => import("./secant-tangent").then((m) => m.SecantTangent));
export const SectorExplorer = dynamic(() => import("./sector-explorer").then((m) => m.SectorExplorer));
export const SetBuckets = dynamic(() => import("./set-buckets").then((m) => m.SetBuckets));
export const ShellSession = dynamic(() => import("./shell-session").then((m) => m.ShellSession));
export const SigFigs = dynamic(() => import("./sig-figs").then((m) => m.SigFigs));
export const SigmaSum = dynamic(() => import("./sigma-sum").then((m) => m.SigmaSum));
export const SortByKey = dynamic(() => import("./sort-by-key").then((m) => m.SortByKey));
export const SortSteps = dynamic(() => import("./sort-steps").then((m) => m.SortSteps));
export const SpecialMethods = dynamic(() => import("./special-methods").then((m) => m.SpecialMethods));
export const SquaresOnSides = dynamic(() => import("./squares-on-sides").then((m) => m.SquaresOnSides));
export const SqueezePlot = dynamic(() => import("./squeeze-plot").then((m) => m.SqueezePlot));
export const StackHeap = dynamic(() => import("./stack-heap").then((m) => m.StackHeap));
export const StepGrowth = dynamic(() => import("./step-growth").then((m) => m.StepGrowth));
export const StringSlicer = dynamic(() => import("./string-slicer").then((m) => m.StringSlicer));
export const StructLayout = dynamic(() => import("./struct-layout").then((m) => m.StructLayout));
export const StructPacker = dynamic(() => import("./struct-packer").then((m) => m.StructPacker));
export const SubstitutionAreas = dynamic(() => import("./substitution-areas").then((m) => m.SubstitutionAreas));
export const TaylorPlot = dynamic(() => import("./taylor-plot").then((m) => m.TaylorPlot));
export const TermPlot = dynamic(() => import("./term-plot").then((m) => m.TermPlot));
export const TextOrNumber = dynamic(() => import("./text-or-number").then((m) => m.TextOrNumber));
export const TracebackReader = dynamic(() => import("./traceback-reader").then((m) => m.TracebackReader));
export const TriangleRules = dynamic(() => import("./triangle-rules").then((m) => m.TriangleRules));
export const TrigGraphs = dynamic(() => import("./trig-graphs").then((m) => m.TrigGraphs));
export const TrigSolutions = dynamic(() => import("./trig-solutions").then((m) => m.TrigSolutions));
export const TruthTableBuilder = dynamic(() => import("./truth-table-builder").then((m) => m.TruthTableBuilder));
export const Truthiness = dynamic(() => import("./truthiness").then((m) => m.Truthiness));
export const TryFlow = dynamic(() => import("./try-flow").then((m) => m.TryFlow));
export const UnitCircle = dynamic(() => import("./unit-circle").then((m) => m.UnitCircle));
export const ValidityTable = dynamic(() => import("./validity-table").then((m) => m.ValidityTable));
export const VectorSum = dynamic(() => import("./vector-sum").then((m) => m.VectorSum));
export const VennCompare = dynamic(() => import("./venn-compare").then((m) => m.VennCompare));
export const WordCounter = dynamic(() => import("./word-counter").then((m) => m.WordCounter));
export const WrapCircle = dynamic(() => import("./wrap-circle").then((m) => m.WrapCircle));
