/**
 * The top-level map: ten tracks, their modules in order, and the lessons
 * written so far. Modules with no lessons are planned; they are written in
 * focused batches, a module at a time, ahead of the learner.
 *
 * PATH is the one order the learner goes through the written modules, as
 * Arnav set: Learn opens their lessons in this order, one after another,
 * the Map lists them in it, and each lesson's "Where this goes" names the
 * lesson after it. Foundations runs its two strands side by side a module
 * at a time: a Python module, then a maths one. A module is named by its
 * topic, never by a number.
 */
import type { Module, ModuleMode, Track } from "./types";

const planned = (id: string, title: string, mode: ModuleMode = "sequential"): Module => ({
  id,
  title,
  mode,
  lessons: [],
  status: "draft",
});

/** Planned modules of a track, in order. Ids are numbered from 1; learners see only the titles. */
function modules(prefix: string, titles: string[], modes: Partial<Record<number, ModuleMode>> = {}) {
  return titles.map((title, index) => planned(`${prefix}-${index + 1}`, title, modes[index + 1]));
}

const PYTHON: Module[] = modules(
  "python",
  [
    "First programs",
    "Values and types",
    "Conditions and loops",
    "Functions",
    "Lists, dictionaries and strings",
    "Files and errors",
    "Tracing and debugging",
    "Testing with pytest",
    "The command line and Git",
  ],
  {
    1: "parallel",
    2: "parallel",
    3: "parallel",
    4: "parallel",
    5: "parallel",
    6: "parallel",
    7: "parallel",
    8: "parallel",
    9: "parallel",
  },
);
PYTHON[0].status = "published";
PYTHON[0].lessons = ["py-first-program", "py-arithmetic", "py-variables", "py-text", "py-errors", "py-programs"];
PYTHON[0].summary =
  "What a program is and how Python runs it, arithmetic, names and values, text and f-strings, reading error messages, and whole programs from Python's toolbox.";
PYTHON[1].status = "published";
PYTHON[1].lessons = ["py-booleans", "py-floats", "py-indexing", "py-methods", "py-types"];
PYTHON[1].summary =
  "True and false with comparisons and logic, floats and the numbers that stay exact, taking text apart, string methods, and every value's type, None and truth.";
PYTHON[2].status = "published";
PYTHON[2].lessons = ["py-if", "py-while", "py-for", "py-loop-control", "py-nested-loops"];
PYTHON[2].summary =
  "Choosing with if, elif and else, repeating with while and for, range, stopping early with break and continue, searching, and loops inside loops with a count of how many times they run.";
PYTHON[3].status = "published";
PYTHON[3].lessons = ["py-def", "py-return", "py-scope", "py-recursion"];
PYTHON[3].summary =
  "Your own functions with def, parameters and arguments, return values, local and global names, functions that call functions, default and keyword arguments, and recursion.";
PYTHON[4].status = "published";
PYTHON[4].lessons = ["py-lists", "py-mutation", "py-comprehensions", "py-dicts", "py-tuples"];
PYTHON[4].summary =
  "Lists with indexes and slices, list methods and the names that share one list, splitting and joining text, comprehensions, dictionaries for lookup and counting, and tuples and nested data.";
PYTHON[5].status = "published";
PYTHON[5].lessons = ["py-files", "py-try", "py-raise", "py-parsing", "py-json"];
PYTHON[5].summary =
  "Writing and reading text files, catching errors with try and except, else and finally, raising errors of your own and how they travel up the calls, reading records a line at a time while setting bad lines aside, and saving data as JSON and JSON lines.";
PYTHON[6].status = "published";
PYTHON[6].lessons = ["py-state", "py-boundaries", "py-inspect", "py-silent-bugs"];
PYTHON[6].summary =
  "Stopping a program at a line and saying what it holds, loop invariants, off-by-one errors and edge cases, looking inside a running program with print and assert, narrowing a bug down by halving, and the bugs that raise no error.";
PYTHON[7].status = "published";
PYTHON[7].lessons = ["py-pytest", "py-raises", "py-parametrize", "py-fixtures", "py-tdd"];
PYTHON[7].summary =
  "Tests as functions that pytest finds and runs, reading its report, testing errors with pytest.raises and floats with pytest.approx, one test for many cases with parametrize, fixtures with tmp_path and capsys, and writing tests first, then checking they catch bugs.";
PYTHON[8].status = "published";
PYTHON[8].lessons = ["py-shell", "py-pipes", "py-cli", "py-git", "py-branches", "py-remotes"];
PYTHON[8].summary =
  "Working at a terminal with paths, files and folders, standard output, standard error and the exit status, pipelines of filters, programs that read their command line with sys.argv and argparse, Git's commits and the hashes it names everything by, branches and merging, and remotes: clone, fetch, pull and push, and pull requests.";

const MATHS: Module[] = modules(
  "maths",
  [
    "Arithmetic and number sense",
    "Fractions, ratios and percentages",
    "Algebra",
    "Functions and graphs",
    "Exponents and logarithms",
    "Geometry and trigonometry",
    "Sequences and series",
    "Counting and chance",
    "Logic and first proofs",
  ],
  {
    1: "parallel",
    2: "parallel",
    3: "parallel",
    4: "parallel",
    5: "spiral",
    6: "parallel",
    7: "parallel",
    8: "parallel",
    9: "parallel",
  },
);
MATHS[0].status = "published";
MATHS[0].lessons = ["num-place-value", "num-integers", "num-laws", "num-division", "num-primes", "num-estimation"];
MATHS[0].summary =
  "Place value and binary, the integers, the laws of arithmetic, division with remainders, primes and the greatest common divisor, and estimation.";
MATHS[1].status = "published";
MATHS[1].lessons = ["num-fractions", "num-fraction-arithmetic", "num-decimals", "num-ratios", "num-percentages"];
MATHS[1].summary =
  "Fractions as equal shares and their arithmetic, decimals that stop or recur, ratios and proportion, and percentages through to compound growth.";
MATHS[2].status = "published";
MATHS[2].lessons = [
  "alg-expressions",
  "alg-brackets",
  "alg-equations",
  "alg-formulas",
  "alg-inequalities",
  "alg-simultaneous",
];
MATHS[2].summary =
  "Letters for numbers and like terms, expanding and factorising brackets, solving and forming linear equations, rearranging formulas and algebraic fractions, inequalities with interval notation and absolute values, and simultaneous equations.";
MATHS[3].status = "published";
MATHS[3].lessons = [
  "fn-functions",
  "fn-linear",
  "fn-quadratics",
  "fn-polynomials",
  "fn-composition",
  "fn-transformations",
];
MATHS[3].summary =
  "Functions as rules with one output for each input, their graphs, straight lines with their gradients, parallel and perpendicular, quadratic equations by factorising, completing the square and the formula, with the discriminant, the vertex of a parabola, polynomials and the factor theorem, composite and inverse functions, and moving graphs by translations, reflections and stretches.";

MATHS[4].status = "published";
MATHS[4].lessons = ["ex-powers", "ex-roots", "ex-growth", "ex-logarithms", "ex-log-equations"];
MATHS[4].summary =
  "The laws of indices with zero and negative powers, roots, surds and fractional powers, exponential growth and decay, logarithms and their laws, and solving exponential equations with the natural logarithm.";

MATHS[5].status = "published";
MATHS[5].lessons = [
  "geo-angles",
  "geo-area",
  "geo-similarity",
  "geo-pythagoras",
  "geo-trig",
  "geo-unit-circle",
  "geo-triangles",
  "geo-identities",
];
MATHS[5].summary =
  "Angles where lines meet and the angles of polygons, the areas of flat shapes and circles and the volumes of solids, congruent and similar triangles, Pythagoras' theorem and the distance between points, sine, cosine and tangent with their inverses, radians, the unit circle and the graphs of sine and cosine, the sine and cosine rules for any triangle, and the addition formulas with the equations they solve.";

MATHS[6].status = "published";
MATHS[6].lessons = ["seq-sequences", "seq-arithmetic", "seq-sigma", "seq-geometric", "seq-limits"];
MATHS[6].summary =
  "Sequences given by a formula for the nth term or by a rule from one term to the next, arithmetic sequences and their sums, sigma notation, geometric sequences and their sums, and what a sequence tends to.";
MATHS[7].status = "published";
MATHS[7].lessons = [
  "cnt-product",
  "cnt-arrange",
  "cnt-choose",
  "prob-chance",
  "prob-conditional",
  "prob-trials",
  "prob-bayes",
];
MATHS[7].summary =
  "The product and sum rules and counting what is left out, arrangements with factorials and permutations, choosing with combinations and Pascal's triangle through to the binomial theorem, probability with equally likely outcomes and the rule for either or both, conditional probability, independence and waiting for a first success, repeated trials with the binomial probabilities and expected value, and the law of total probability with Bayes' theorem.";
MATHS[8].status = "published";
MATHS[8].lessons = [
  "log-statements",
  "log-conditionals",
  "log-validity",
  "log-deduction",
  "log-quantifiers",
  "log-proofs",
];
MATHS[8].summary =
  "Statements joined by not, and, or, if and if and only if, with their truth tables, the converse and the contrapositive and the laws of equivalence, valid arguments and the forms that are and are not, Fitch-style proofs with subproofs, every and some with their negations and their order, and proofs in words: direct, through the contrapositive, by contradiction, with Euclid's proof that the primes never end, and by cases.";

const MATHEMATICS: Module[] = modules(
  "mathematics",
  [
    "Discrete maths and proof",
    "Single-variable calculus",
    "Linear algebra I: vectors, matrices and elimination",
    "Linear algebra II: spaces, rank, eigenvalues, SVD and PCA",
    "Multivariable and matrix calculus",
    "Probability",
    "Statistics",
    "Optimisation",
    "Information theory",
    "Numerical methods and floating point",
    "High-dimensional probability",
  ],
  { 1: "parallel", 2: "spiral", 5: "spiral" },
);
MATHEMATICS[0].status = "published";
MATHEMATICS[0].lessons = [
  "dm-sets",
  "dm-functions",
  "dm-relations",
  "dm-cardinality",
  "dm-induction",
  "dm-recurrences",
  "dm-bezout",
  "dm-congruences",
  "dm-graphs",
  "dm-trees",
];
MATHEMATICS[0].summary =
  "Sets, functions and relations; the sizes of infinite sets and Cantor's diagonal argument; induction, recursive definitions and recurrences; Bézout's identity, unique factorisation, congruences, inverses and Fermat's little theorem; and graphs, Euler's theorem, trees and binary trees.";
MATHEMATICS[1].status = "published";
MATHEMATICS[1].lessons = [
  "calc-limits",
  "calc-continuity",
  "calc-derivatives",
  "calc-rules",
  "calc-chain-rule",
  "calc-mvt",
  "calc-extrema",
  "calc-approximation",
  "calc-taylor",
  "calc-gradient-descent",
  "calc-integrals",
  "calc-ftc",
  "calc-techniques",
  "calc-series",
];
MATHEMATICS[1].summary =
  "Limits, the squeeze theorem and the ε–δ definition; continuity with the intermediate and extreme value theorems; the derivative, its rules and the chain rule with implicit differentiation; the mean value theorem and L'Hôpital's rule; extrema, convexity and optimisation; linear approximation and Newton's method; Taylor polynomials and their remainder; gradient descent and when it converges; the definite integral and numerical integration; the fundamental theorem and antiderivatives; substitution, integration by parts and improper integrals; and infinite series with power series.";
MATHEMATICS[2].status = "published";
MATHEMATICS[2].lessons = [
  "la-vectors",
  "la-dot-product",
  "la-matrices",
  "la-matrix-multiply",
  "la-elimination",
  "la-elimination-matrices",
  "la-inverses",
  "la-lu",
  "la-transpose",
  "la-determinants",
];
MATHEMATICS[2].summary =
  "Vectors, their combinations and lengths; the dot product with angles, projection and the Cauchy–Schwarz and triangle inequalities; matrices as linear maps, their products, the laws of matrix algebra and what a product costs; systems of equations solved by elimination, and elimination as elementary and permutation matrices; inverses, Gauss–Jordan and singular matrices; the factors L and U and solving with them; the transpose and symmetric matrices; and determinants, their rules and cofactors.";
MATHEMATICS[3].status = "published";
MATHEMATICS[3].lessons = [
  "la2-subspaces",
  "la2-bases",
  "la2-four-subspaces",
  "la2-complete-solution",
  "la2-change-of-basis",
  "la2-orthogonality",
  "la2-least-squares",
  "la2-gram-schmidt",
  "la2-eigenvalues",
  "la2-diagonalisation",
  "la2-symmetric",
  "la2-svd",
  "la2-low-rank",
  "la2-pca",
];
MATHEMATICS[3].summary =
  "Vector spaces and subspaces; independence, bases and dimension; the four fundamental subspaces with rank and rank–nullity; reduced row echelon form and the complete solution to Ax = b; linear maps and change of basis; orthogonal complements; projections and least squares; orthonormal bases, Gram–Schmidt and QR; eigenvalues and eigenvectors; diagonalisation, powers and Markov matrices; the spectral theorem, positive definite matrices and quadratic forms; the singular value decomposition and the matrix norm; low-rank approximation and the pseudoinverse; and the covariance matrix with principal component analysis.";
MATHEMATICS[4].status = "published";
MATHEMATICS[4].lessons = [
  "mv-partials",
  "mv-differentiability",
  "mv-chain-rule",
  "mv-hessian",
  "mv-matrix-calculus",
  "mv-backpropagation",
  "mv-autodiff",
  "mv-descent",
  "mv-lagrange",
  "mv-integrals",
];
MATHEMATICS[4].summary =
  "Functions of several variables, partial derivatives, the gradient and directional derivatives; the total derivative, linearisation and the Jacobian; the multivariable chain rule and implicit differentiation; the Hessian, second-order Taylor polynomials and classifying critical points; derivatives with respect to vectors and matrices, their identities and differentials; computational graphs, backpropagation and the gradients of a layer; forward and reverse mode automatic differentiation with gradient checking; gradient descent and conditioning; Lagrange multipliers and what the multiplier means; and double integrals, change of variables and the Gaussian integral.";
MATHEMATICS[5].status = "published";
MATHEMATICS[5].lessons = [
  "prob-spaces",
  "prob-discrete",
  "prob-expectation",
  "prob-continuous",
  "prob-joint",
  "prob-conditional-expectation",
  "prob-transformations",
  "prob-lln",
  "prob-clt",
  "prob-multivariate-normal",
  "prob-markov-chains",
  "prob-monte-carlo",
];
MATHEMATICS[5].summary =
  "Sample spaces, events and the axioms, with what follows from them; random variables, their distributions and the discrete families; expectation, linearity, variance and covariance; densities and the continuous families; joint and conditional distributions, conditional expectation and the law of total expectation; transformations of random variables, sums by convolution and moment generating functions; Markov's and Chebyshev's inequalities and the law of large numbers; the central limit theorem and normal approximations; the multivariate normal, its marginals and its conditionals; Markov chains and their stationary distributions; and Monte Carlo estimation, importance sampling and Markov chain Monte Carlo.";
MATHEMATICS[6].status = "published";
MATHEMATICS[6].lessons = [
  "mean-of-a-list",
  "stats-estimators",
  "stats-mle",
  "stats-intervals",
  "stats-testing",
  "stats-comparing",
  "stats-regression",
  "stats-bayesian",
  "stats-experiments",
];
MATHEMATICS[6].summary =
  "Describing data by its centre, spread and quantiles; sampling distributions, standard errors, bias, variance and consistency; likelihood, maximum likelihood and Fisher information; confidence intervals and the bootstrap; hypothesis tests, their errors and power; t-tests and multiple comparisons; linear regression and inference for its slope; Bayesian inference with priors, posteriors and conjugate priors; and randomised experiments, A/B tests and confounding.";
MATHEMATICS[7].status = "published";
MATHEMATICS[7].lessons = [
  "opt-convexity",
  "opt-gd-analysis",
  "opt-momentum",
  "opt-sgd",
  "opt-adaptive",
  "opt-newton",
  "opt-duality",
  "opt-regularisation",
  "opt-nonconvex",
];
MATHEMATICS[7].summary =
  "Optimisation problems, convex sets and functions, and tests for convexity; smooth and strongly convex functions, with sublinear and linear convergence of gradient descent; heavy-ball momentum and Nesterov's acceleration; stochastic gradients, mini-batches, the noise floor and learning-rate schedules; AdaGrad, RMSProp, Adam with bias correction and AdamW; Newton's method, backtracking line search, BFGS and L-BFGS; the KKT conditions and Lagrangian duality; L2 and L1 penalties, soft thresholding and proximal gradient descent; and saddle points, local minima and the flat and sharp minima of neural networks.";
MATHEMATICS[8].status = "published";
MATHEMATICS[8].lessons = [
  "info-entropy",
  "info-joint",
  "info-kl",
  "info-continuous",
  "info-mutual",
  "info-coding",
  "info-compression",
];
MATHEMATICS[8].summary =
  "Surprise and entropy, and the entropy of several variables with its chain rule; KL divergence, cross-entropy as a training loss with a floor, and what each direction of a divergence forgives; differential entropy, the normal as the distribution with the most, and the divergence between two normals; mutual information, the data processing inequality, noisy channels, capacity and the channel coding theorem in outline; prefix codes, the Kraft inequality, Shannon's source coding theorem and Huffman's algorithm; and entropy rate, arithmetic coding, perplexity and bits per byte, with a language model as a compressor.";
MATHEMATICS[9].status = "published";
MATHEMATICS[9].lessons = [
  "nm-floating-point",
  "nm-error",
  "nm-summation",
  "nm-conditioning",
  "nm-low-precision",
  "nm-linear-systems",
  "nm-iterative",
  "nm-odes",
];
MATHEMATICS[9].summary =
  "How a float is stored, infinity, NaN and subnormals, and rounding to the nearest float; cancellation and formulas that avoid it, and log-sum-exp; the error of a long sum, pairwise and Kahan summation, and why a parallel sum changes from run to run; the condition number of a problem and of a matrix, and backward stability; fp16, bf16 and fp8, mixed precision and loss scaling; partial pivoting, Cholesky factorisation and least squares by QR; Jacobi and Gauss–Seidel iteration, conjugate gradients and preconditioning; Euler's method, Runge–Kutta methods, adaptive steps and stiff equations.";

const SOFTWARE: Module[] = modules(
  "software",
  [
    "Python in depth",
    "Data structures and algorithms",
    "Computer systems: bits, memory, C, processes and Linux",
    "C and C++ for performance",
    "Testing, profiling and debugging",
    "Software design and code review",
    "Concurrency",
    "Networking and web APIs, with TypeScript",
    "Databases and SQL",
    "Git, CI and containers",
  ],
  { 1: "parallel" },
);
SOFTWARE[0].status = "published";
SOFTWARE[0].lessons = [
  "py-sets",
  "py-first-class",
  "py-closures",
  "py-decorators",
  "py-classes",
  "py-special-methods",
  "py-inheritance",
  "py-generators",
  "py-context-managers",
  "py-typing",
  "py-packages",
];
SOFTWARE[0].summary =
  "Sets, counters and the hashing behind them, functions as values with key functions, *args and **kwargs, closures and decorators, classes with class attributes, properties, special methods and dataclasses, inheritance and protocols, iterators, generators and itertools, context managers and exceptions of your own, type hints and a type checker, and modules, packages and environments.";
SOFTWARE[1].status = "published";
SOFTWARE[1].lessons = [
  "ds-complexity",
  "ds-binary-search",
  "ds-sorting",
  "ds-quicksort",
  "ds-recurrences",
  "ds-linked-lists",
  "ds-hash-tables",
  "ds-heaps",
  "ds-trees",
  "ds-graph-search",
  "ds-weighted-graphs",
  "ds-greedy",
  "ds-dynamic-programming",
  "ds-dp-tables",
  "ds-backtracking",
];
SOFTWARE[1].summary =
  "Running time, big O and amortised cost; binary search and bisect; sorting from insertion sort to merge sort and quicksort, selection and the lower bound; recurrences and divide and conquer; linked lists, stacks and queues; hash tables; heaps; trees, search trees and balancing; graph search and topological order; Dijkstra's algorithm, union-find and spanning trees; greedy algorithms and exchange arguments; dynamic programming in one and two dimensions; and backtracking with pruning.";
SOFTWARE[2].status = "published";
SOFTWARE[2].lessons = [
  "sys-bits",
  "sys-integers",
  "sys-bytes",
  "sys-binary-formats",
  "sys-c",
  "sys-pointers",
  "sys-structs",
  "sys-memory",
  "sys-memory-bugs",
  "sys-compilation",
  "sys-virtual-memory",
  "sys-processes",
  "sys-files",
  "sys-environment",
];
SOFTWARE[2].summary =
  "Integers as rows of bits, with the bitwise operators and masks; fixed widths, two's complement and overflow; bytes, UTF-8, byte order and binary formats; C with its types, arrays, pointers and structs; the stack, the heap, memory bugs and sanitisers; compiling and linking; virtual memory; processes and signals; file descriptors, system calls and permissions; and the environment and the tools that watch processes.";
SOFTWARE[3].status = "published";
SOFTWARE[3].lessons = [
  "cpp-basics",
  "cpp-raii",
  "cpp-move",
  "cpp-templates",
  "cpp-layout",
  "cpp-optimiser",
  "cpp-undefined",
  "cpp-bindings",
  "cpp-builds",
];
SOFTWARE[3].summary =
  "C++ from C, with references, const, namespaces, std::string and std::vector; constructors, destructors, RAII and smart pointers; copies, moves and the rule of five; templates, containers, iterators and algorithms; contiguous memory, cache lines, and arrays of structs against structs of arrays; optimisation levels, inlining, reading the assembly and vectorisation; undefined behaviour and the sanitiser and warnings that catch it; calling C and C++ from Python with ctypes, pybind11 and NumPy's buffers; and builds with CMake, debug and release, and link-time optimisation.";

SOFTWARE[4].status = "published";
SOFTWARE[4].lessons = [
  "test-doubles",
  "test-properties",
  "test-coverage",
  "test-debuggers",
  "test-profiling",
  "test-benchmarking",
  "test-logging",
];
SOFTWARE[4].summary =
  "Unit, integration and end-to-end tests, fakes and stubs passed in as arguments, and mocks patched where the name is looked up; properties and Hypothesis's generated, shrunk inputs; line and branch coverage, mutation testing and fuzzing; pdb, post-mortem debugging and hung processes; cProfile, sampling profilers and flame graphs, tracemalloc and reference cycles; benchmarks with warm-up, repeats and noise, and fair comparisons; and structured logging with flaky tests.";

SOFTWARE[5].status = "published";
SOFTWARE[5].lessons = [
  "design-abstraction",
  "design-readability",
  "design-contracts",
  "design-patterns",
  "design-refactoring",
  "design-apis",
  "design-review",
  "design-docs",
];
SOFTWARE[5].summary =
  "Interfaces that hide a decision, coupling, cohesion and deep modules; names, small functions and comments that say why; preconditions, postconditions and invariants, and errors raised at the boundary; strategy, factory and observer, dependency injection and pure functions; refactoring in small steps under tests, and the smells that call for it; library interfaces that are hard to misuse, and versioning without breaking callers; reviewing a change and writing one to be reviewed; and docstrings, READMEs, design documents and decision records.";

SOFTWARE[6].status = "published";
SOFTWARE[6].lessons = [
  "conc-threads",
  "conc-locks",
  "conc-processes",
  "conc-async",
  "conc-patterns",
  "conc-memory-models",
];
SOFTWARE[6].summary =
  "Threads, the GIL and when threads speed Python up, and races that lose updates; locks and critical sections, deadlock and a lock order, and condition variables; processes and pools, sharing data between processes, and the speed-up Amdahl's and Gustafson's laws allow; the event loop, coroutines, tasks and gather, timeouts and cancellation with asyncio; producers and consumers on a queue, thread pools and futures, and semaphores; and memory models, atomic operations and compare-and-swap.";

SOFTWARE[7].status = "published";
SOFTWARE[7].lessons = [
  "net-layers",
  "net-http",
  "net-javascript",
  "net-typescript",
  "net-async-ts",
  "net-server",
  "net-streaming",
  "net-auth",
  "net-performance",
];
SOFTWARE[7].summary =
  "Packets, layers, TCP, UDP, sockets and the names DNS looks up; HTTP, TLS and what HTTP/2 and HTTP/3 change; JavaScript, from Python, and TypeScript's types, narrowing and generics; promises, several calls at once, and fetch and the ways it fails; REST, idempotency and a server in FastAPI that checks what it is sent; server-sent events, WebSockets and gRPC; passwords, sessions, signed tokens, CORS and OAuth; and latency and its tail, caching, rate limits, and timeouts and retries that help.";

SOFTWARE[8].status = "published";
SOFTWARE[8].lessons = [
  "sql-relational",
  "sql-joins",
  "sql-aggregation",
  "sql-subqueries",
  "sql-windows",
  "sql-design",
  "sql-indexes",
  "sql-plans",
  "sql-transactions",
  "sql-python",
];
SOFTWARE[8].summary =
  "Tables, keys and SELECT, with what NULL does to a condition; joins, and rows that find no partner; grouping, HAVING and totals that count twice; subqueries, WITH and queries that follow a family to any depth; window functions, ranks and running totals; normal forms and the rules a table refuses by; B-tree indexes on one column and on several, and reading a plan; transactions, isolation levels and row locks; and SQL from Python: parameters, round trips and migrations.";

SOFTWARE[9].status = "published";
SOFTWARE[9].lessons = [
  "ops-git-history",
  "ops-git-recovery",
  "ops-collaboration",
  "ops-ci",
  "ops-ci-speed",
  "ops-images",
  "ops-containers",
  "ops-environments",
];
SOFTWARE[9].summary =
  "Rebasing, fixups and undoing; the reflog, bisect and searching history; protected branches, code owners and merge queues; what a workflow runs, when, and what it hands on; making it quick with caches, matrices and shards; images, layers and builds in stages; containers, their files, their networks and Compose; and lockfiles, resolvers and images for GPUs.";

export const TRACKS: Track[] = [
  {
    id: "foundations",
    number: 0,
    title: "Foundations",
    hours: 180,
    summary: "School mathematics and a first programming language, side by side.",
    strands: [
      { id: "python", title: "Programming in Python", short: "Python", modules: PYTHON },
      { id: "maths", title: "Mathematics", modules: MATHS },
    ],
  },
  {
    id: "mathematics",
    number: 1,
    title: "Mathematics",
    hours: 300,
    summary: "The mathematics machine learning is written in, proved rather than recited.",
    strands: [
      {
        id: "mathematics",
        title: "Mathematics",
        modules: MATHEMATICS,
      },
    ],
  },
  {
    id: "software",
    number: 2,
    title: "Software engineering",
    hours: 230,
    summary: "Programs that are correct, fast and readable, from Python in depth to C++ and the machine.",
    strands: [
      {
        id: "software",
        title: "Software engineering",
        short: "Software",
        modules: SOFTWARE,
      },
    ],
  },
  {
    id: "ml",
    number: 3,
    title: "Machine learning",
    hours: 230,
    summary: "From fitting a line to post-training a language model, each step derived and built.",
    strands: [
      {
        id: "ml",
        title: "Machine learning",
        modules: modules(
          "ml",
          [
            "Learning from data",
            "Linear models",
            "Classical ML: trees, ensembles, kernels and clustering",
            "Neural networks from scratch",
            "Training deep networks",
            "Convolutional and sequence models",
            "Transformers",
            "Language models and scaling laws",
            "Reinforcement learning foundations",
            "Post-training: SFT, reward models, RLHF and DPO",
            "Evaluation",
            "Interpretability and alignment basics",
          ],
          { 4: "spiral", 5: "spiral" },
        ),
      },
    ],
  },
  {
    id: "ml-engineering",
    number: 4,
    title: "ML engineering",
    hours: 220,
    summary: "Training and serving models fast, on one GPU and then on many.",
    strands: [
      {
        id: "ml-engineering",
        title: "ML engineering",
        modules: modules("ml-engineering", [
          "NumPy to PyTorch",
          "Single-GPU training at speed",
          "An LLM from scratch: BPE tokeniser to trained model",
          "Efficient attention and memory",
          "Distributed training: data, ZeRO and FSDP, tensor, pipeline and sequence parallel",
          "Inference and serving",
          "Numerics and stability at scale",
          "Research engineering and ablations",
        ]),
      },
    ],
  },
  {
    id: "distributed",
    number: 5,
    title: "Distributed systems and cloud",
    hours: 130,
    summary: "Machines that fail, clocks that disagree, and how large training runs survive both.",
    strands: [
      {
        id: "distributed",
        title: "Distributed systems and cloud",
        modules: modules("distributed", [
          "Failure models, time and RPC",
          "Replication and consensus with Raft",
          "Consistency and transactions",
          "Partitioning, storage and caching",
          "Cluster schedulers: Kubernetes and Slurm",
          "Cloud fundamentals and cost",
          "Collective communication and ML networking",
          "Fault-tolerant large-scale training design",
        ]),
      },
    ],
  },
  {
    id: "data",
    number: 6,
    title: "Data engineering",
    hours: 70,
    summary: "Turning raw text and logs into clean, deduplicated training data.",
    strands: [
      {
        id: "data",
        title: "Data engineering",
        modules: modules("data", [
          "Data modelling and analytical SQL",
          "File formats: Parquet and Arrow",
          "Batch processing",
          "Streaming basics",
          "Pretraining data pipelines",
          "Data quality, lineage and privacy",
        ]),
      },
    ],
  },
  {
    id: "mlops",
    number: 7,
    title: "MLOps",
    hours: 60,
    summary: "Experiments you can reproduce and models you can ship, watch and roll back.",
    strands: [
      {
        id: "mlops",
        title: "MLOps",
        modules: modules("mlops", [
          "Experiment tracking and reproducibility",
          "Data and model versioning",
          "CI/CD and eval gates for models",
          "Deployment, monitoring and drift",
          "Capacity and cost management",
        ]),
      },
    ],
  },
  {
    id: "hpc",
    number: 8,
    title: "Hardware and HPC",
    hours: 130,
    summary: "How the hardware really runs your code, and kernels that keep it busy.",
    strands: [
      {
        id: "hpc",
        title: "Hardware and HPC",
        modules: modules("hpc", [
          "Computer architecture and caches",
          "Performance engineering and the roofline model",
          "Parallel programming: threads and MPI",
          "GPU architecture",
          "GPU programming: WGSL, then CUDA, then Triton",
          "Kernels for ML",
          "Accelerators, interconnects and ML compilers",
        ]),
      },
    ],
  },
  {
    id: "security",
    number: 9,
    title: "Security and reliability",
    hours: 80,
    summary: "Keeping models, weights and services safe, and keeping them up.",
    strands: [
      {
        id: "security",
        title: "Security and reliability",
        modules: modules("security", [
          "Threat modelling, cryptography and access control",
          "Application, infrastructure and supply-chain security",
          "ML and LLM security",
          "SLOs, observability and incident response",
          "Resilience testing and capacity planning",
        ]),
      },
    ],
  },
];

/**
 * The one path through the written modules, as Arnav set: Learn takes the
 * learner through them in this order, a module's lessons in its own order,
 * with each module's mini-capstone once its ideas have settled
 * (engine/learn/engine.ts). The Map lists the modules in the same order.
 * Foundations alternates a Python module and a maths one; Python in depth
 * and Data structures and algorithms come before the maths module they
 * pair with. A lesson builds only on ideas taught earlier on the path
 * (tests/unit/content.test.ts), and every published module is on it
 * (tests/unit/drafts.test.ts).
 */
const PATH: Module[] = [
  PYTHON[0],
  MATHS[0],
  PYTHON[1],
  MATHS[1],
  PYTHON[2],
  MATHS[2],
  PYTHON[3],
  MATHS[3],
  PYTHON[4],
  MATHS[4],
  PYTHON[5],
  MATHS[5],
  PYTHON[6],
  MATHS[6],
  PYTHON[7],
  MATHS[7],
  PYTHON[8],
  MATHS[8],
  SOFTWARE[0],
  MATHEMATICS[0],
  SOFTWARE[1],
  MATHEMATICS[1],
  SOFTWARE[2],
  MATHEMATICS[2],
  SOFTWARE[3],
  MATHEMATICS[3],
  SOFTWARE[4],
  MATHEMATICS[4],
  SOFTWARE[5],
  MATHEMATICS[5],
  SOFTWARE[6],
  MATHEMATICS[6],
  SOFTWARE[7],
  MATHEMATICS[7],
  SOFTWARE[8],
  MATHEMATICS[8],
  SOFTWARE[9],
  MATHEMATICS[9],
];

/** The written lessons on the path, in the order Learn opens them. */
export const SEQUENCE: string[] = PATH.flatMap((module) => module.lessons);

/**
 * Draft modules are open in previews, in development and in tests, so work in
 * progress can be tried end to end; production opens published modules only,
 * as Axiom does with AXIOM_CONTENT. BEDROCK_CONTENT=all opens drafts anywhere
 * (CI's production build sets it), and BEDROCK_CONTENT=published shows what
 * production shows.
 */
export function draftsVisible(env: Record<string, string | undefined> = process.env): boolean {
  if (env.BEDROCK_CONTENT === "published") return false;
  return env.BEDROCK_CONTENT === "all" || env.VERCEL_ENV === "preview" || env.NODE_ENV !== "production";
}

/** A module the learner may meet: written, and published unless drafts are visible. */
export function moduleOpen(module: Module, drafts = draftsVisible()): boolean {
  return module.lessons.length > 0 && (module.status === "published" || drafts);
}

/** A lesson the learner may meet: in a module that is open. */
export function lessonOpen(lessonId: string, drafts = draftsVisible()): boolean {
  const place = moduleOf(lessonId);
  return !!place && moduleOpen(place.module, drafts);
}

/** The modules on the path the learner may meet, in its order: those the Map lists. */
export function pathModules(drafts = draftsVisible()): Module[] {
  return PATH.filter((module) => moduleOpen(module, drafts));
}

/** The lessons on the path the learner may meet, in the order Learn opens them. */
export function pathLessons(drafts = draftsVisible()): string[] {
  return pathModules(drafts).flatMap((module) => module.lessons);
}

export function allModules(): Module[] {
  return TRACKS.flatMap((track) => track.strands.flatMap((strand) => strand.modules));
}

/** The module a lesson belongs to, with its track. */
export function moduleOf(lessonId: string): { track: Track; module: Module } | null {
  for (const track of TRACKS) {
    for (const strand of track.strands) {
      for (const candidate of strand.modules) {
        if (candidate.lessons.includes(lessonId)) return { track, module: candidate };
      }
    }
  }
  return null;
}
