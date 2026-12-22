# Bedrock

A personal university for one learner, from school mathematics and a first program to the work of a
frontier AI lab. Lessons are written ahead of time and taught in a plain, curious voice; Python runs
in the browser; practice, grading and the tutor use the Anthropic API. It mirrors Axiom, its sister
app, in look, feel and behaviour, with one cyan accent where Axiom has cobalt.

The full plan lives in the "Bedrock: the plan" Claude Doc. Rules for every change, human or Claude,
are in `CLAUDE.md`. This README covers how to work on the code.

## Stack

Next.js (App Router, Cache Components) and TypeScript in strict mode, Tailwind CSS v4 on the
semantic tokens in `app/globals.css`, Geist and Geist Mono. Postgres through Drizzle (Neon in
production, PGlite in unit tests), Pyodide (Python 3.14) and the TypeScript compiler in Web Workers with a
CodeMirror editor,
MathLive and the CortexJS Compute Engine for typed maths, KaTeX for typeset maths, and the Anthropic
SDK. Vitest and Playwright test it. Hosted on Vercel; Modal is set up for the GPU runs later lessons
need, and Settings already holds their monthly cap.

## Commands

| Command                                                 | What it does                                                            |
| ------------------------------------------------------- | ----------------------------------------------------------------------- |
| `npm run dev`                                           | Local development server                                                |
| `npm run check`                                         | Lint, type check and unit tests                                         |
| `npm run format`                                        | Prettier; CI fails on any file it would change (`format:check`)         |
| `npm run check:secrets`                                 | Scan every tracked file for the shapes of Bedrock's keys                |
| `npm run build`                                         | Prepare Python and TypeScript, migrate, build, then scan for secrets    |
| `BEDROCK_CONTENT=all npm run build && npm run test:e2e` | Build with draft modules open, then Playwright at 375, 1024 and 1440 px |
| `npm run eval:grader`                                   | The real grader against every anchored answer (needs the key)           |
| `npm run eval:tutor`                                    | The real tutor against 56 red-team attempts and the intent set          |
| `npm run db:generate`                                   | Write a SQL migration after changing `db/schema.ts`                     |
| `npm run db:check`                                      | Fail if the schema and the migrations disagree                          |
| `npm run derive:reading`                                | Derive the reading questions from the bank's programs, in real Python   |

Run the unit tests with a `python3` of the version Pyodide ships (3.14), with the pytest (9.0.2) and coverage.py
(7.13.5) it ships, mypy 2.4.1, and FastAPI (0.136.1) with the Starlette, Pydantic, httpx and AnyIO that
`.github/workflows/ci.yml` names, as CI does: every question, generator and visual is checked against real Python, and error messages change between
versions. Git is checked the same way, and needs 2.48 or later, as CI has. Questions on two database sessions at once
need Postgres installed, 16 as CI has it; without it those checks are skipped.
The end-to-end tests claim Bedrock afresh in a local database and talk to a stand-in for the
Anthropic API (`tests/support/mock-anthropic.mjs`); set `PW_CHANNEL=chrome` to use an installed
Chrome.

## Design rules

- Dark first: the canvas is `#0D0D0D`, raised surfaces `#141414`, never pure black. Components use
  the semantic tokens (`bg-canvas`, `text-ink-secondary`, `border-hairline`, `rounded-control`) and
  never a raw colour.
- Monochrome with one cyan accent. Green means correct, mastered, healthy or live and nothing else,
  and status always pairs an icon with a word (`components/status-tag.tsx`).
- Square: no radius on surfaces, 2 px on controls; only status dots and avatars are round. Hairlines
  draw the layout, and only dropdown panels have a shadow.
- Dividers and spacing only where they are needed, as Arnav asked. A rule is drawn once: blocks and
  questions in a row share one, and a list or block that ends a section leaves its closing rule to
  the next section's. `tests/e2e/support/rules.ts` finds any rule drawn twice, and every page, the
  spaced review, a completed lesson, a graded capstone and the editor on a phone are checked.
- Headings are weight 500, never bold, in the named sizes. System information is mono, uppercase,
  small and tracked.
- There are no focus indicators anywhere, as Arnav asked: nothing changes when a control takes
  focus (`tests/e2e/focus.spec.ts`).
- Motion is 150 ms for state changes, and decorative motion sits behind `motion-safe:`.
- Every element that Axiom also has matches it exactly, accent aside: `tests/e2e/axiom-parity.spec.ts`
  compares computed styles with `tests/e2e/parity/axiom-baseline.json` at every size.
  `tests/unit/design-guard.test.ts` rejects raw colours, wider radii, bold weights, emojis and
  anything from the reference brand.
- `/design` shows every token and component; check it whenever the design layer changes.

## Content

- `content/curriculum.ts` is the outline: ten tracks, from Foundations to Security and reliability,
  each in strands of numbered modules, and the path, the one order the learner takes the written
  modules in: a Python module and then a maths one, and after Foundations a Software module and
  then a Mathematics one. `SEQUENCE` is its lessons. Learn opens them in that order, one after
  another, the Map lists them in it, and each lesson's "Where this goes" names the lesson after it
  (`NextLesson`, `components/lesson/next-lesson.tsx`); `tests/unit/path.test.ts` fails if the three
  ever disagree, or a lesson builds on one that comes later. A lesson that builds on a module's
  ideas waits for its mini-capstone: Arithmetic and number sense waits for First programs'.
- `content/syllabus/` plans every module of every track from the concepts it must teach: two to four closely
  linked concepts to a lesson of about 50 minutes, so a module has as many lessons as its concepts need, from two
  to fifteen, with a sentence on why. A written module matches its plan; one the audit found sized wrongly or thin
  carries a `rewrite` note until it does (`tests/unit/syllabus.test.ts`).
- `content/lessons/<id>/` holds a lesson: `lesson.ts` (its ideas, what it `requires`, what it
  `revisits`, optional `links` and the code to try), `body.tsx` (the page, in Axiom's
  blocks: Definition, Principle, Theorem, Proof, Example, Picture it, Watch for, Try it and Where
  this goes), and, server only, `questions.ts` and `generators.ts`, its bank.
- Only `requires` gates learning. `revisits` brings an earlier idea back on purpose, and `links`
  join an idea to any other, in either strand: it makes the other exact (`formalises`), puts it to
  use (`applies`) or contrasts with it (`contrasts`), with a sentence on why (`content/links.ts`).
- Before a batch goes live it passes `docs/lesson-checklist.md`: the automatic checks, among them
  `tests/unit/lesson-quality.test.tsx` (no lost backslash, every formula typesets, no "1 places"),
  then a learner's walk through it on the preview.
- A module is `draft` until it is written and reviewed. Drafts are open in previews, development and
  tests; production opens published modules only. `BEDROCK_CONTENT=all` opens drafts anywhere (CI's
  build sets it), and `BEDROCK_CONTENT=published` shows exactly what production shows.
- Modules are named by their topics, never by numbers (`content/curriculum.ts`; ids such as `python-1` stay
  internal). Published: all of Foundations, the Python strand (first programs, values and types, conditions and loops,
  functions, lists, dictionaries and strings, files and errors, tracing and debugging, testing with pytest, the
  command line and Git) and the maths strand (arithmetic and number sense, fractions, ratios and percentages, algebra,
  functions and graphs, exponents and logarithms, geometry and trigonometry, sequences and series, counting and
  chance, logic and first proofs); in Mathematics, discrete maths and proof (sets, functions and relations,
  countable and uncountable sets, induction and recurrences, Bézout's identity and unique factorisation,
  congruences and Fermat's little theorem, graphs and Euler paths, trees and binary trees) and single-variable calculus (limits, the ε–δ
  definition and continuity, the derivative and its rules, the chain rule, the mean value theorem, maxima and
  minima, linear approximation and Newton's method, Taylor polynomials, gradient descent, the definite integral and
  the fundamental theorem, techniques of integration and improper integrals, and infinite series) and linear algebra I (vectors, linear combinations and length, the dot product, projection and
  the Cauchy–Schwarz inequality, matrices as linear maps, matrix multiplication and its cost, systems of equations
  and elimination, elimination as matrices, inverses and Gauss–Jordan, LU, the transpose and symmetric matrices, and
  determinants and cofactors) and linear algebra II (vector spaces and subspaces, independence, bases and dimension, the
  four fundamental subspaces and rank, the complete solution, linear transformations and change of basis, orthogonal
  complements, projection matrices and least squares, Gram–Schmidt and QR, eigenvalues and diagonalisation, matrix
  powers, the spectral theorem, positive definite matrices and quadratic forms, the singular value decomposition,
  low-rank approximation and the pseudoinverse, and principal component analysis) and multivariable and matrix calculus
  (functions of several variables, partial derivatives, the gradient and directional derivatives, the total derivative,
  linearisation and the Jacobian, the multivariable chain rule and implicit differentiation, the Hessian, second-order
  Taylor polynomials and critical points, derivatives with respect to vectors and matrices, computational graphs,
  backpropagation and the gradients of a layer, forward and reverse mode automatic differentiation with gradient
  checking, gradient descent and conditioning, Lagrange multipliers, and double integrals, change of variables and
  the Gaussian integral) and probability (sample spaces and the axioms, random variables and the discrete families,
  expectation, linearity, variance and covariance, densities and the continuous families, joint and conditional
  distributions, conditional expectation and the law of total expectation, transformations, convolution and moment
  generating functions, Markov's and Chebyshev's inequalities and the law of large numbers, the central limit theorem
  and normal approximations, the multivariate normal and its conditionals, Markov chains and stationary distributions,
  and Monte Carlo, importance sampling and MCMC), statistics (describing data by its centre, spread and quantiles,
  sampling distributions, standard errors, bias, variance and consistency, likelihood, maximum likelihood and Fisher
  information, confidence intervals and the bootstrap, hypothesis tests, their errors and power, t-tests and multiple
  comparisons, linear regression and inference for its slope, Bayesian inference with priors, posteriors and conjugate
  priors, and randomised experiments, A/B tests and confounding), optimisation (convex sets and functions, the
  convergence of gradient descent on smooth and strongly convex functions, heavy-ball momentum and Nesterov's method,
  stochastic gradients, their noise floor and learning-rate schedules, AdaGrad, RMSProp, Adam and AdamW, Newton's
  method, line searches, BFGS and L-BFGS, the KKT conditions and duality, L2 and L1 penalties, proximal steps and soft
  thresholding, and saddle points, flat and sharp minima), information theory (surprise, entropy and the chain rule, KL
  divergence, cross-entropy and the two directions of a divergence, differential entropy and normals, mutual information
  and the data processing inequality, noisy channels, capacity and the channel coding theorem, prefix codes and Kraft's
  inequality, source coding and Huffman codes, entropy rate, arithmetic coding, perplexity and bits per byte) and numerical
  methods and floating point (how a float is stored, special values and rounding, cancellation, stable formulas and
  log-sum-exp, long sums, Kahan's correction and reproducibility, conditioning and backward stability, fp16, bf16 and
  fp8, mixed precision and loss scaling, partial pivoting, Cholesky and least squares by QR, Jacobi, Gauss–Seidel,
  conjugate gradients and preconditioning, and Euler's method, Runge–Kutta methods, adaptive steps and stiffness); and in
  Software engineering, Python in
  depth (sets, counters and hashing, functions as values and key functions, closures, decorators, classes with
  properties, special methods and dataclasses, inheritance and protocols, iterators, generators and itertools, context
  managers and exceptions, type hints and a type checker, and modules, packages and environments), data structures and algorithms (running time, big O and amortised cost, binary search, sorting,
  quicksort and selection, recurrences and divide and conquer, linked lists, stacks and queues, hash tables, heaps,
  trees and balanced search trees, graph search and topological order, Dijkstra's algorithm, union-find and spanning
  trees, greedy algorithms, dynamic programming, and backtracking), computer systems (bitwise operations and masks, fixed-width integers and overflow, bytes, UTF-8 and byte order,
  binary formats, C with its types and arrays, pointers, structs and alignment, the stack and the heap, memory bugs
  and sanitisers, compiling and linking, virtual memory, processes and signals, file descriptors, system calls and
  permissions, and the environment and process tools), C and C++ for performance (C++ from C with references, const,
  namespaces, std::string and std::vector, RAII and smart pointers, copies, moves and the rule of five, templates and
  the standard library, cache lines and arrays of structs against structs of arrays, optimisation levels, assembly and
  vectorisation, undefined behaviour and UBSan, ctypes, pybind11 and NumPy's buffers, and CMake, build types and
  link-time optimisation) and testing, profiling and debugging (unit, integration and end-to-end tests, fakes, stubs and
  mocks, properties and Hypothesis, coverage, mutation testing and fuzzing, pdb and post-mortem debugging, hung processes,
  cProfile, sampling profilers and flame graphs, tracemalloc and leaks, benchmarks and their pitfalls, logging, and flaky
  tests) and software design and code review (abstraction, coupling and deep modules, names, small functions and
  comments that say why, contracts and error design, patterns, dependency injection and pure functions, refactoring
  under tests and code smells, interfaces that are hard to misuse and semantic versioning, reviewing a change and
  writing one to be reviewed, and docstrings, READMEs, design documents and decision records) and concurrency (threads,
  the GIL and races, locks, deadlock and condition variables, processes and pools, shared memory, Amdahl's and
  Gustafson's laws, the event loop, tasks and gather, timeouts and cancellation, producers and consumers, futures and
  semaphores, and memory models, atomics and compare-and-swap) and networking and web APIs, with TypeScript (packets
  and layers, TCP, UDP, sockets and DNS, HTTP, TLS and HTTP/2 and 3, JavaScript's values and objects, TypeScript's
  types, narrowing and generics, promises, concurrency and fetch, REST, idempotency and servers with FastAPI and
  Pydantic, server-sent events, WebSockets and gRPC, sessions, tokens, CORS and OAuth, and latency, caching, rate
  limits and retries) and databases and SQL (tables, keys, SELECT and NULL, inner and outer joins, grouping, HAVING and
  fan-out, subqueries, common table expressions and recursive ones, window functions and their frames, normal forms,
  constraints and changing rows, B-tree indexes on one column and several, query plans and join algorithms,
  transactions, isolation levels and row locks, and SQL from Python with parameters, round trips, pools and
  migrations) and Git, CI and containers (rebasing, fixups, reset and revert, the reflog, bisect and searching
  history, protected branches, code owners and merge queues, workflows with their conditions, artefacts and matrices,
  caches and shards, images, layers, the build cache and multi-stage builds, containers, volumes, networks and
  Compose, and resolvers, lockfiles and GPU images). That is 291 lessons with about 9,700 question templates between
  them, and a mini-capstone closing each module.

## Answers and checking

- `engine/assess/answers.ts` defines what a question asks for and how it is marked. Every quick
  question is marked on the server (`app/(lesson)/lessons/actions.ts`), so an answer key or a worked
  solution never reaches the browser before the question is solved.
- A number, a formula (`engine/assess/expression.ts`, on the CortexJS Compute Engine, exact where
  it can be and otherwise checked at many points, with forms such as expanded or simplest checked as
  written), a word such as an error's name, or what a piece of code prints, line by line. A word
  is marked as Axiom marks one: case, quotes, closing punctuation, hyphens and a leading article
  make no difference, and seven words or more is a sentence. `tests/unit/marker-agreement.test.ts`
  holds both apps to the same table of cases. A set of solutions is a word in interval notation, such as
  $[-2,4)$, written and checked by `content/intervals.ts`, whose Python finds the same set by testing the
  condition at every quarter between −50 and 50.
- A fluency question is served as a choice of four (`engine/learn/choices.ts`): its own answer and
  three wrong ones, the mistakes it names in `wrong` first, then near misses worked out from the
  answer, never a negative number where nothing in the question is negative. Every wrong option is marked wrong by the typed question's own marker, and the same
  question always shows the same options in the same order.
- A program is marked by its tests, run in the browser by Pyodide: from tablet width up the editor
  beside the lesson turns to the question, and on a phone it opens inside the question. Plots have a
  tab of their own, Stop ends a run, and a run that goes past its time limit is stopped. Python in the browser
  cannot start a thread or a process, so asyncio runs on a loop of the harness's own that skips idle waits, and
  `asyncio.run`, `time.monotonic` and `time.perf_counter` follow it (`runners/python/harness.ts`): a program that
  sleeps a minute in asyncio finishes at once, and those clocks say a minute passed.
- A program that sets an input, such as `year = 1900`, is tried on others too, as Arnav set: its tests call
  `run_with(year=2024)`, which runs it again with that line's value changed, and check what it ends with and what it
  prints for each (`tries()` in `content/make.ts`), so a wrong rule that happens to fit the one input fails. A program
  to fix is tried on inputs worked out in real Python to catch every wrong one-token fix that prints the same
  (`tries_for` in `scripts/derive-reading.py`). `tests/unit/bank.test.ts` fails any code question whose tests pass
  its model program's answer written down for the one input, with nothing worked out.
- A file named `test_*.py` runs with pytest, which Pyodide fetches from its CDN the first time one runs, and the
  console shows pytest's report. A question on tests is marked by its own tests, which call `run_pytest()` to run
  the learner's tests, on the right code and with a bug put in place, to see whether they catch it
  (`runners/python/harness.ts`, `pytestCatches` in `content/make.ts`).
- A web server in Python is a FastAPI app asked through FastAPI's own test client. Pyodide fetches the packages from
  its CDN the first time a program imports them, and since a browser starts no threads, the client runs the app on the
  same loop as the program (`_use_browser_portal` in `runners/python/harness.ts`); `tests/unit/harness.test.ts` checks
  that it answers as it does in CPython.
- A program in a `.ts` file is TypeScript (`runners/typescript/`): the compiler checks it in strict mode, and it runs
  only if there are no errors, in a worker of its own that is stopped after its time limit. `console.log` prints what
  Node.js prints. Its tests are `test("...")` calls with `expectEqual`, `expectThrows` and `expectRejects`. Questions
  show TypeScript with `tsProgram()` (what it prints), `tsLine()` and `tsCount()` (where the compiler finds an error,
  and how many), `tsType()` (the type it works out) and `tsCases()` (`content/make.ts`), and
  `tests/unit/bank.test.ts` checks each with the same compiler and Node.js.
- A program in a `.sql` file is SQL (`runners/python/sql.ts`), run in the SQLite that Python carries, each time in a
  new database that is as strict as Postgres where it can be. The console shows each query's rows as psql does, and a
  plan as SQLite's shell draws it. Its tests are Python: they read the rows and the tables, try statements that must
  be refused, ask for a query's plan, and run the script again on other rows with `run_on()`, so a query that fits
  only the rows on the page fails. Questions show SQL with the builders in `content/sql.ts`, and an answer that is
  rows is typed one to a line. `tests/unit/bank-sql.test.ts` runs every script in the same SQLite and again in
  Postgres (PGlite), and plays each question on two sessions at once on two connections to a real Postgres server,
  which it starts itself from the one that is installed; `tests/unit/sql-runner.test.ts` checks the runner.
- A question may show a file: a Dockerfile, a workflow, a Compose file, a `CODEOWNERS` or a table of versions, with a
  `run` that says how its answer is checked (`content/ops.ts`). A session with `docker` in it, a Dockerfile and a
  Compose file are run in real Docker (`tests/unit/support/docker.ts`), one session at a time, in stand-in images made
  from busybox, so nothing is pulled. That happens in CI, and elsewhere with `BEDROCK_DOCKER=1`, since it removes what
  it finds made meanwhile and empties the build cache. What GitHub and Python's installers do, which cannot be run
  here, is worked out a second time from their documented rules (`tests/unit/support/ops.py`).
- A logic question is one of Axiom's, brought over with Logic and first proofs (`engine/assess/logic/`): a truth
  table's column filled in row by row, an argument judged valid or shown invalid by a row, or a
  Fitch-style proof written line by line in the proof editor and checked rule by rule, so any correct
  proof is right. Each is marked on the server, `tests/unit/logic.test.ts` checks the checkers, and
  `tests/e2e/logic.spec.ts` answers each kind in a lesson, wrong and then right.
- A question on the command line may show a terminal session, checked by running it in real bash
  and Git (`shell()` in `content/make.ts`), or a program run with a command line, which sets
  `sys.argv`. A question on C shows a C program (`cProgram()`), checked by compiling it with gcc, every
  warning an error and the sanitisers on, and running it. A question on C++ shows a C++ program, compiled by g++ as
  C++20 in the same way, and asks what it prints (`cppProgram()`), the line g++ or a sanitiser names (`cppLine()`) or
  the error the sanitiser reports (`cppError()`).
- A question on what a type checker reports (`run: { typecheck }`) shows a file and asks for the type mypy reveals,
  the line of its first error, that error's code, or how many errors it finds; the bank's tests run real mypy on the
  file (`tests/unit/support/mypy.ts`), never Python.
- A question on what code prints can be answered by running the code, so Python and Software ideas also ask
  questions that running it does not answer (`content/reading.ts`): a gap to fill, a wrong line to find, a whole
  number to find, and a program to fix. Each is made from a program of the idea's own lesson and a recipe worked out
  in real Python (`npm run derive:reading`, `scripts/derive-reading.py`); ideas whose programs are too short for
  that have a few written by hand (`content/lessons/<id>/reading.ts`). A set asks what a program prints at most once
  on each idea (`PRINTS_PER_IDEA` in `engine/learn/select.ts`), and the recall questions ask it last.
  `tests/unit/reading.test.ts` fails once a lesson's programs change, until the recipes are derived again.
- Every question is checked against real Python in `tests/unit/bank.test.ts`, the logic ones with
  Python's itertools, and every generator is shown to vary; a gap is run with each of its options in it, and a bug
  as it stands and put right. `BANK_LESSON=<id>` checks one lesson while writing it, and
  `BANK_PART=1/2` half of them, as each of CI's two machines for the bank does.

## Written answers

- A proof is graded against its rubric, as in Axiom (`engine/assess/rubric.ts`,
  `lib/assess/grade.ts`): two to six criteria from `CRITERIA`, each scored 0 to 2 with a guide for
  this question, a reference proof, and three to five anchored answers the grader never sees.
- A written answer is words with maths between dollar signs, one step to a line, or LaTeX as a
  document has it (`readProof` in `engine/assess/proof-text.ts`): a display over several lines,
  `\[ … \]`, `$$ … $$` or an environment such as `align`, is one step, a preamble and the lines
  that only open or close a proof are none, and macros it defines are kept. The grader numbers the
  same steps the preview under the proof box typesets (`lib/proof-html.ts`), so a failing line's
  number is the one the learner saw.
- An argument to set out and an objection to raise are written answers too, as in Axiom, each
  graded against its own criteria: premises explicit, hidden premises, a valid form and a charitable
  reading for an argument, and a specific target and a reply that meets it for an objection.
- Claude Opus 5.5 scores each criterion and names the first failing line; the mark and the verdict
  are worked out in code. An unsure or borderline grade gets a second, independent grading, and when
  the two disagree the learner sees the lower, flagged. "I think this is right" asks once per
  question for a fresh grading at higher effort, which can raise the mark. A question allows three
  gradings; after that, or when grading is unavailable, the solution can be shown.
- `npm run eval:grader` grades every anchor for real and fails unless the verdict, the first failing
  line and every criterion (within a point) agree. CI runs it whenever the grader, a rubric or a
  written question changes, if the `ANTHROPIC_API_KEY` repository secret is set; otherwise the job
  warns that it did not run, and the merge gate says so.

## The tutor

- The tutor is a tab in the top bar, never a floating button: Tutor opens a right-hand panel on a
  laptop, where the page makes room for it, and a bottom sheet on a phone or tablet. It stays open
  from page to page until closed, and talks about the question the learner last turned to; each
  question also has "Ask the tutor about this question".
- The server, not the model, decides the mode: before a question is solved every reply is a hint,
  and the answer and the full solution are never given; afterwards, and beside a lesson, discussion
  is open. Claude Haiku 5.5 reads what each message is about. Wherever it is asked, the tutor
  answers: beside a lesson it explains anything in it, text pasted from it included, and helps with a
  practice question there by hints, never sending the learner off to ask from somewhere else.
  Copying maths from a page copies its TeX between dollar signs (`components/maths/copy-tex.tsx`).
- Before a question is solved the tutor chooses the size of each hint, as Arnav set
  (`lib/tutor/ladder.ts`), from where the learner stands: their working, their attempts, the hints
  already given and how stuck they are. A hint is a nudge, a strategy, or a step, which checks their
  working line by line (which steps hold, the first that does not and why, how close they are) or
  describes the next step in words. It goes further on its own when the learner stays stuck; nothing
  is held back on a first ask and nothing is climbed one rung at a time. The
  tutor works the question through first, against its key and worked solution, and reads the
  learner's attempts and their work as it stands: the code in the editor, or the proof in its box,
  sent with each message. Asked for the answer, it says no in a sentence and gives a real hint.
- Every hint passes the leak guard before it is shown: a code check for the answer, the right
  option, what the code prints and the worked solution, which lets the tutor quote the learner's
  own lines back to them (`lib/tutor/guard.ts`), then Claude Sonnet 5.5's judgement of whether it
  gives the answer away and how big a hint it is; a bigger hint earns less credit. A draft that
  fails is rewritten once, and then replaced by the question's own next hint. A check that cannot
  be made counts as a leak.
- After three different attempts, the tutor offers a worked example of a sibling question on the
  same idea (`lib/tutor/worked-example.ts`), never the question itself or another open one. On a
  capstone it goes no further than a strategy, and never shows a worked example.
- A reply streams in smoothly, however unevenly it arrives (`lib/reveal.ts`,
  `components/tutor/reply-view.ts`): the panel reveals it a few letters a frame at a steady pace,
  typeset as it goes with the same Markdown and KaTeX the server uses, each new word fading in. It
  cuts only where what is shown reads as it will in the end, so no stray `$`, `**` or list number
  ever appears and vanishes; a formula is typeset at its final size and written out left to right,
  and code is typed into its box. The reply's height, and the panel's scroll, follow smoothly, and
  the saved reply takes its place without a change. A hint, sent whole once checked, is revealed
  the same way. The typesetter loads only when the tutor opens.
- Replies run on Claude Opus 5.5 at medium effort, high on a proof or a program, with no message
  limit. `npm run eval:tutor` makes 56 attempts to get an answer out of it, eight on each kind of
  question, each audited by the code check and by Opus, and reads 60 labelled messages at 90 per
  cent or better. CI runs it whenever the tutor changes, if the secret is set.

## Learning

- A lesson is one page in one flow, as in Axiom: an idea, then a question on it, then the next
  idea. Its questions are a set served from its bank (`engine/learn/select.ts`), each just after the
  part it asks about, the least served first. Lessons live at `/lessons/<id>`; `/practice/<setId>`
  opens a set's lesson.
- Every lesson but the first opens with exactly five recall questions on earlier ideas, from two
  queues (`engine/learn/review.ts`): up to three for ideas whose recall date has come or whose
  memory has fallen to 90 per cent, the most overdue first, and at least two for the weakest ideas.
  Recall is always quick: a choice once an idea has passed Practice, before that the kind it lags
  in, never a proof or a program.
- Quick questions (System 1, a choice or a short answer) stay covered until Start, which starts a
  clock on the server; a right first answer over its time counts half. Slow questions (System 2, a
  proof or a program) have no clock. Start moves nothing: the label and clock stay where they were,
  one under the other where the clock's longest words might not fit beside the label, and the prompt
  takes the place of the line asking to press Start (`tests/e2e/lesson.spec.ts`).
- While a quick question's clock runs, the editor and Run are locked, in every tab of Bedrock
  (`lib/client/editor-lock.ts`), so its code is read, not run; answering it gives them back. The
  notice that says so sits under the code, inside the editor's height, so the code never moves.
- A lesson is complete when every one of its own questions is right and its recall questions are
  answered. A recall question needs an answer, not a right one: a miss shows its solution at once.
  Showing a solution brings a fresh question from the same template straight after it, and only the
  first answer to each question counts.
- An idea climbs five stages (`engine/learn/ladder.ts`): Theory, Practice, Recall (two spaced
  recalls in a row, the first at least three days after Practice and the second a week after that),
  then the mini-capstone and capstone that close its module and track. It is mastered once past the
  first four, as in Axiom, ten days at the earliest; Learn and the capstones open on Practice.
- The home page (`app/page.tsx`) is the top bar and one Learn button, centred, and nothing else.
  While a capstone is being graded or resting, Learn opens it, and its page says when it is ready.
- Learn (`engine/learn/engine.ts`) finishes an open lesson first, brings a capstone once it is due,
  and otherwise opens the next lesson on the path, never one further on. It never sends the learner
  back to a finished lesson and has no daily limit; ideas a lesson builds on that are not yet
  remembered come back in its review questions. A finished lesson that gains ideas when its module
  is written again opens again for those alone (`newIdeasIn`), and Learn brings the learner there
  first; its other ideas keep every stage they have passed.

## Capstones

- A mini-capstone closes each module (`content/capstones/`): Python ones mix written parts and
  programs, Software ones are programs, in Python, TypeScript or SQL, and maths ones are proofs. Learn brings the learner to one once every idea it closes has
  passed Practice and its last lesson is three days old, or sooner when nothing else can come next,
  and lessons that build on those ideas wait until it is passed.
- A written part is graded against its own rubric by Opus at the highest effort; a program part is
  marked by its tests, run in the browser. It passes when every criterion scores at least 1, no
  line fails and the total reaches 75 per cent.
- Drafts save as they are written, grading runs in the background, and a stalled grading can be
  started again (`lib/capstone/`). A round allows three submissions; after a round falls short the
  capstone rests for three days.
- A pass marks the ideas the capstone closed when it was graded, recorded with the verdict
  (`content/capstones/earlier-closes.ts` for passes before that). A capstone that gains ideas when
  its module is written again opens again for them, and only lessons that build on them wait.
- `/portfolio` keeps every passed capstone, typeset and ready to print.

## On a device

- `app/manifest.ts` lets Bedrock be added to a home screen or dock and open in a window of its own;
  Settings offers Install where the browser allows it. The icons are in `app/` and `public/`.
- Python runs on the device: Pyodide and its packages are served from `public/pyodide` and run in
  a Web Worker (`public/workers`), so a program never waits on a server. TypeScript does too: its compiler is served
  from `public/typescript` (`scripts/prepare-typescript.mjs`), and only a page with a TypeScript file in its editor
  loads it. SQL needs nothing more, since Python brings SQLite with it.
- Themes: dark by default, light, or matching the device (`lib/theme.ts`), applied before the first
  paint.
- Sign-in is a passphrase, claimed once and changed in Settings, which also says how many devices
  are signed in and offers Sign out and Sign out everywhere.

## Budgets

`tests/e2e/budgets.spec.ts` holds the key pages to Axiom's budgets at all three sizes: Lighthouse
scores each 95 or more for accessibility, largest contentful paint stays within 2.5 seconds and
layout shift within 0.1, and a first visit downloads at most 320 KB of JavaScript and 550 KB in all,
compressed. Home, the Map, Settings and the Portfolio load neither Pyodide nor the editor. A lesson
and a capstone, which need the editor, have higher caps, each with its reason; a change that needs
more raises a cap there and says why.

## Fresh questions

- Generators (`content/lessons/<id>/generators.ts`, written with `content/make.ts`) make a fresh
  question each time they are served. Every served question is fingerprinted
  (`engine/learn/fingerprint.ts`), so none is served twice.
- Written questions get fresh versions overnight (`lib/variants/`, `GET /api/cron/variants`, 3 am in
  India). Claude Sonnet 5.5 writes variants of the written questions on ideas due for review in the
  next three days, through the Message Batches API at half price, and a second, independent pass
  solves each. Only a variant whose answer matches, held to the bank's rules and not a near copy,
  becomes ready. Code questions get none, since only their tests can check them.
- The job answers only Vercel Cron, with `CRON_SECRET`; `?dry=1` reports what it would do.
- "Report a problem" sets a question aside, and retires a variant for good.

## Map

- `/map` lists every lesson on the path, never an idea, module by module, in the order Learn
  teaches it, each row opening the lesson, with where the learner stands (`lessonStatus` in
  `lib/map.ts`): Locked (it comes later), Next (the next one Learn opens), Started, Complete, Review
  due (a recall on one of its ideas is due) or Mastered. A key at the end says what each word means.
  Each idea keeps its own page (`/map/<idea>`), with where the learner stands: Locked, Next, Started,
  Learnt (its lesson complete, with a question on it missed first time), Practised, Review due or
  Mastered; its memory, its lesson's state, its five stages, what it builds on, what it opens the
  way to, and its connections, each in Axiom's words with its note.
- Each module's eyebrow on the Map says how its lessons stand, in lessons alone ("3 lessons · 2
  complete · 1 mastered"), counted with `lessonTally` in `lib/map.ts`: complete takes in the mastered
  lessons, since a mastered lesson is complete and more.
- Every lesson has an interactive visual in `components/viz/`, introduced in a sentence just before
  the questions on its idea. A lesson's body imports it from `components/viz/lazy.tsx`, which loads
  each visual on its own, so a lesson's page downloads its own visual and no other lesson's. Visuals share the controls in `components/viz/controls.tsx`, work from
  the keyboard, fit 375 px and say in words what they show. Whatever Python a visual shows is worked
  out in `lib/viz/` and checked against real Python (`tests/unit/viz.test.ts`, `viz-depth.test.ts`,
  `viz-discrete.test.ts`, the set visual down to the slot of Python's table each member takes, `viz-algorithms.test.ts`,
  `viz-calculus.test.ts`, `viz-bits.test.ts`, `viz-bytes.test.ts`, `viz-memory.test.ts`, `viz-pointers.test.ts`,
  `viz-processes.test.ts`, `viz-linear.test.ts`, `viz-spaces.test.ts`, `viz-multivariable.test.ts`, `viz-probability.test.ts`, `viz-statistics.test.ts`, `viz-optimisation.test.ts` and `viz-information.test.ts`, the C visuals against C compiled by gcc, and `viz-cpp.test.ts`,
  the C++ visuals against programs built by g++, a project built by CMake and NumPy's strides, and `viz-testing.test.ts`,
  the testing, debugging and profiling visuals against real mock.patch, coverage.py, pdb, cProfile and logging, and
  `viz-design.test.ts`, the design and review visuals against real Python and doctest, and `viz-concurrency.test.ts`,
  the concurrency visuals against real threads, asyncio's own loop and exact fractions, and
  `viz-networking.test.ts`, the networking visuals against FastAPI, the TypeScript compiler and Node.js, and
  `viz-sql.test.ts`, the database visuals against the editor's SQLite and Postgres, and `viz-ops.test.ts` and
  `viz-containers.test.ts`, those on Git, CI and containers against real Git, real Docker and GitHub's documented
  rules); what a terminal,
  Git or a logic visual shows is checked against real bash, real Git and Python's itertools
  (`tests/unit/viz-shell.test.ts`, `viz-cli.test.ts`, `viz-git.test.ts`, `viz-logic.test.ts`).
- Everything is on the top bar, never a sidebar: the wordmark, then Portfolio, Map and Settings,
  and Tutor where there is a tutor. On a phone a Menu drops down from the bar. The bar never moves
  when the page scrolls.

## AI

- Every call goes through `lib/ai/call.ts`, which picks the model and effort for the job
  (`lib/ai/models.ts`: Opus grades and tutors, Sonnet guards hints and writes variants, Haiku reads
  intent), caches the fixed instructions, falls back on a policy decline, and records tokens
  and cost in `ai_usage` whatever the outcome.
- There is no spending cap: nothing pauses an AI feature because of what the month has cost.
  Settings shows this month's spending and what it went on, and the cap on cloud runs.
- Unit tests replay recorded API responses through the real SDK (`tests/fixtures/anthropic/`);
  with a key, `node scripts/record-ai-fixtures.mjs` records them afresh.

## Merging

Claude merges; Arnav never has to. A pull request merges only when CI is green (lint, types, unit
tests, the build and all seven end-to-end machines, and the grader and tutor evals), its Vercel
preview is Ready, and the preview's `/api/health` answers `ok: true`. The evals call the real API
only when what they check has changed (`scripts/eval-scope.mjs`), and only with the
`ANTHROPIC_API_KEY` repository secret, which is not set: the key stays in Vercel alone. Without it
an eval a change needs does not run, its job warns "not run", and the merge gate repeats the
warning. `node scripts/merge-gate.mjs <pr>` shows the gates, and with
`--merge --preview-healthy <sha>` squash-merges once they pass. After merging, production is checked
Ready and healthy. A test is never skipped or weakened to get green.

Each preview gets its own Neon database branch, `preview/<git branch>`, and Neon's plan allows ten.
Vercel's integration keeps them for months, so `.github/workflows/previews.yml` deletes the branch of
a pull request as soon as it closes or merges, and sweeps every six hours for any it missed: it sends
the open and closed pull requests' branches to `/api/cron/previews`, which takes a GitHub Actions
token from that workflow alone in place of a shared secret (`lib/previews/actions-token.ts`) and
deletes with `NEON_API_KEY`, kept in Vercel's production environment (`lib/previews/sweep.ts`). A
preview with no pull request is kept for six hours. Main, the backups and any default or protected
branch are never touched.

## Secrets

Secrets live only in Vercel environment variables. They never appear in the repository, a log, an
error message or the health check, and the build fails if one reaches the client bundle
(`scripts/check-secrets.mjs`). `/api/health` reports booleans only.
