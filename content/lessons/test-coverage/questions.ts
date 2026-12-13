import "server-only";
import { pytestCatches } from "@/content/make";
import { coverageOf } from "@/content/tpd";
import { written } from "@/engine/learn/items";

const lines = (xs: string[]) => xs.join("\n") + "\n";

const GRADE = lines([
  "def grade(marks):",
  "    if marks < 0:",
  '        raise ValueError("marks cannot be negative")',
  "    if marks >= 40:",
  '        return "pass"',
  '    return "fail"',
]);

const TICKET = lines([
  "def ticket(age, student):",
  "    price = 100",
  "    if age < 12:",
  "        price = 50",
  "    if student:",
  "        price -= 20",
  "    return price",
]);

const LABEL = lines([
  "def label(n):",
  "    text = str(abs(n))",
  "    if n < 0:",
  '        text = "minus " + text',
  "    if n % 2 == 0:",
  '        text += " (even)"',
  "    return text",
]);

const DISCOUNT = lines([
  "def discount(total):",
  "    if total >= 500:",
  "        return 50",
  "    return 0",
  "",
  "",
  "def test_discount():",
  "    assert discount(100) == 0",
  "    assert discount(900) == 50",
]);

const LARGEST = lines([
  "def largest(xs):",
  "    best = xs[0]",
  "    for x in xs[1:]:",
  "        if x > best:",
  "            best = x",
  "    return best",
  "",
  "",
  "def mutant_1(xs):",
  "    best = xs[-1]",
  "    for x in xs[1:]:",
  "        if x > best:",
  "            best = x",
  "    return best",
  "",
  "",
  "def mutant_2(xs):",
  "    best = xs[0]",
  "    for x in xs[1:]:",
  "        if x >= best:",
  "            best = x",
  "    return best",
  "",
  "",
  "def mutant_3(xs):",
  "    best = xs[0]",
  "    for x in xs[2:]:",
  "        if x > best:",
  "            best = x",
  "    return best",
  "",
  "",
  "def mutant_4(xs):",
  "    best = 0",
  "    for x in xs[1:]:",
  "        if x > best:",
  "            best = x",
  "    return best",
]);

const FEE = `def fee(amount, member):
    if amount <= 0:
        return 0
    rate = 2 if member else 5
    return amount * rate // 100 + 1`;

const TARGET = lines([
  "def target(data):",
  "    kind = data[0]",
  "    if kind > 250:",
  '        raise ValueError("unknown kind")',
  "    if kind % 16 == 7:",
  "        return 100 // (kind - 39)",
  "    return kind",
  "",
  "",
  "def crashes(data):",
  "    try:",
  "        target(data)",
  "    except Exception:",
  "        return True",
  "    return False",
]);

const RECORDS = `def encode(record):
    name, age = record
    raw = name.encode("ascii")
    return bytes([len(raw)]) + raw + bytes([age])


def decode(data):
    if len(data) < 2 or len(data) != data[0] + 2:
        raise ValueError("wrong length")
    name = data[1 : 1 + data[0]].decode("ascii")
    return name, data[-1]`;

/** The questions written for Coverage, mutants and fuzzing, each served as written. */
export const questions = [
  // Coverage.
  written({
    id: "cv-run",
    concept: "test.coverage",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "cv-lines",
    prompt: "Which command runs a pytest suite under coverage.py, recording every line that runs?",
    question: { kind: "word" },
    key: { kind: "word", expected: "coverage run -m pytest", accept: ["python -m coverage run -m pytest"] },
    wrong: ["coverage report -m", "pytest -m coverage", "coverage pytest -q"],
    explanation:
      "coverage run starts Python with line recording on, and -m pytest runs pytest as a module under it. coverage report then reads what was recorded.",
    hints: ["The command starts with coverage.", "It runs pytest as a module, as python -m pytest does."],
  }),
  written({
    id: "cv-missing-flag",
    concept: "test.coverage",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 30,
    slot: "cv-lines",
    prompt: "Which option makes `coverage report` add the Missing column, the line numbers that never ran?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-m", accept: ["--show-missing"] },
    wrong: ["--branch", "-v", "--fail-under"],
    explanation: "-m, short for --show-missing, adds the column. --branch belongs to coverage run, not to report.",
    hints: ["It is short for show missing.", "One letter, after a dash."],
  }),
  written({
    id: "cv-fail-under",
    concept: "test.coverage",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "cv-lines",
    prompt:
      "Which option makes `coverage report` exit with a failure status when the total is below a number, so that CI fails?",
    question: { kind: "word" },
    key: { kind: "word", expected: "--fail-under", accept: ["--fail-under=90", "fail_under"] },
    wrong: ["--branch", "-m", "--skip-covered"],
    explanation:
      "coverage report --fail-under=90 exits with status 2 below 90 per cent, and a non-zero status fails the CI job.",
    hints: ["It fails when the total is under a number.", "Its name says both."],
  }),
  written({
    id: "cv-pragma",
    concept: "test.coverage",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "cv-lines",
    prompt: "Which comment, put at the end of a line, leaves that line out of coverage.py's count?",
    question: { kind: "word" },
    key: { kind: "word", expected: "# pragma: no cover", accept: ["pragma: no cover"] },
    wrong: ["# noqa", "# type: ignore", "# skip"],
    explanation:
      "# pragma: no cover excludes the line, and on an if or a def, the whole block under it. # noqa silences a linter and # type: ignore a type checker.",
    hints: ["It is a pragma.", "It says the line has no cover."],
  }),
  written({
    id: "cv-def-line",
    concept: "test.coverage",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "cv-lines",
    prompt:
      "A test file imports `grade.py` but never calls `grade`. How many statements does `coverage report` count as missed in `grade.py`?",
    question: { kind: "number", code: GRADE },
    key: { kind: "number", value: 5 },
    run: { value: coverageOf(GRADE, [], false, "miss") },
    wrong: ["6", "0", "4"],
    explanation:
      "The file has six statements. The def line runs when the file is imported, which defines the function; the other five run only when grade is called.",
    hints: ["Which line runs when a file is imported?", "Count the statements, then take away the ones that ran."],
  }),
  written({
    id: "cv-percent",
    concept: "test.coverage",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "cv-branches",
    prompt:
      "The tests call `ticket(30, True)` and `ticket(8, True)` under `coverage run --branch`. What whole-number percentage does the Cover column show for this file?",
    question: { kind: "number", code: TICKET },
    key: { kind: "number", value: 91 },
    run: { value: coverageOf(TICKET, ["ticket(30, True)", "ticket(8, True)"], true, "cover") },
    explanation:
      "All 7 statements run. Of the 4 ways the two ifs can go, 3 are taken: the student check is never false, so 5->7 is missed. Cover counts both: (7 + 3) / (7 + 4) = 10 / 11, which rounds to 91 per cent.",
    hints: [
      "Count the statements that run, and the ways the ifs went.",
      "With --branch, Cover is (lines run + branches taken) / (lines + branches).",
    ],
  }),
  written({
    id: "cv-arc",
    concept: "test.coverage",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 75,
    slot: "cv-branches",
    prompt:
      "The tests call `label(-4)` and `label(6)` under `coverage run --branch`. Every line runs, yet the Missing column lists one arc. Which? Write it as coverage does, such as `2->4`.",
    question: { kind: "word", code: LABEL },
    key: { kind: "word", expected: "5->7", accept: ["5 -> 7"] },
    run: { value: coverageOf(LABEL, ["label(-4)", "label(6)"], true, "missing") },
    explanation:
      "-4 is negative and 6 is not, so the first if goes both ways. Both numbers are even, so the second if, on line 5, never goes on to line 7 directly: 5->7 is missed.",
    hints: [
      "For each if, which way does each call go?",
      "An arc names the line an if is on and the line it would go on to.",
    ],
  }),
  written({
    id: "cv-missing-text",
    concept: "test.coverage",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "cv-lines",
    prompt:
      'Write `missing_text(statements, run)`, which makes coverage\'s Missing column. `statements` lists a file\'s statement line numbers and `run` is the set of those that ran. Give the statements that never ran, in order, joined by `", "`, with each stretch of them that has no statement that ran in between written as a range, `"first-last"`. Lines that are not statements, such as blank lines, never break a range.',
    question: {
      kind: "code",
      fileName: "missing.py",
      starterCode: 'def missing_text(statements, run):\n    return ""\n',
      tests: `def test_one_range():
    expect_equal(missing_text([1, 2, 3, 4, 5, 6, 7], {1}), "2-7")


def test_single_lines():
    expect_equal(missing_text([1, 2, 3, 4, 5, 6, 7], {1, 2, 3, 5, 7}), "4, 6")


def test_ranges_jump_blank_lines():
    expect_equal(missing_text([1, 2, 4, 5, 9, 10], {1, 10}), "2-9")


def test_everything_ran():
    expect_equal(missing_text([1, 2, 3], {1, 2, 3}), "")


def test_unsorted_statements():
    expect_equal(missing_text([8, 3, 5], {5}), "3, 8")
`,
    },
    solution: `def missing_text(statements, run):
    parts = []
    start = end = None
    for line in sorted(statements):
        if line in run:
            if start is not None:
                parts.append(str(start) if start == end else f"{start}-{end}")
                start = None
        else:
            if start is None:
                start = line
            end = line
    if start is not None:
        parts.append(str(start) if start == end else f"{start}-{end}")
    return ", ".join(parts)
`,
    hints: [
      "Walk through the statements in order, keeping where the current stretch of missed ones began.",
      "A statement that ran ends the stretch.",
      "Remember the stretch still open when the loop ends.",
    ],
  }),
  written({
    id: "cv-arcs-run",
    concept: "test.coverage",
    mode: "reasoning",
    difficulty: 1,
    slot: "cv-branches",
    prompt:
      "Branch coverage records arcs: pairs of lines run one straight after the other. Write `arcs_run(func, *args)`, which calls `func(*args)` with a trace function from `sys.settrace` and returns the set of arcs between lines of `func` itself, not of functions it calls, each line counted from the `def` line as 0. Switch tracing off afterwards, even if `func` raises.",
    question: {
      kind: "code",
      fileName: "arcs.py",
      starterCode: "import sys\n\n\ndef arcs_run(func, *args):\n    return set()\n",
      tests: `import sys as _sys


def sample(x):
    y = 0
    if x > 0:
        y = 1
    return y


def helper():
    a = 1
    return a


def calls_helper():
    b = helper()
    return b


def count_up(n):
    total = 0
    for k in range(n):
        total += k
    return total


def test_true_way():
    expect_equal(arcs_run(sample, 5), {(1, 2), (2, 3), (3, 4)})


def test_false_way():
    expect_equal(arcs_run(sample, -5), {(1, 2), (2, 4)})


def test_only_its_own_lines():
    expect_equal(arcs_run(calls_helper), {(1, 2)})


def test_a_loop():
    expect_equal(arcs_run(count_up, 2), {(1, 2), (2, 3), (3, 2), (2, 4)})


def test_tracing_is_switched_off():
    def boom():
        raise KeyError("x")

    try:
        arcs_run(boom)
    except KeyError:
        pass
    expect_equal(_sys.gettrace(), None)
`,
    },
    solution: `import sys


def arcs_run(func, *args):
    code = func.__code__
    arcs = set()
    last = None

    def tracer(frame, event, arg):
        nonlocal last
        if frame.f_code is not code:
            return None
        if event == "line":
            line = frame.f_lineno - code.co_firstlineno
            if last is not None:
                arcs.add((last, line))
            last = line
        return tracer

    sys.settrace(tracer)
    try:
        func(*args)
    finally:
        sys.settrace(None)
    return arcs
`,
    hints: [
      "The trace function gets each frame; compare frame.f_code with func.__code__ to keep to func's own lines.",
      "On a line event, frame.f_lineno - code.co_firstlineno counts from the def line; keep the last one seen.",
      "Put the call in try and sys.settrace(None) in finally.",
    ],
  }),

  // Mutation testing.
  written({
    id: "mut-score",
    concept: "test.mutation",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 45,
    slot: "mut-score",
    prompt:
      "mutmut makes 120 mutants of a module. The tests kill 90 of them, and of the 30 that survive, 20 turn out to be equivalent. What is the mutation score, as a percentage?",
    question: { kind: "number" },
    key: { kind: "number", value: 90 },
    check: "90 / (120 - 20) * 100",
    wrong: ["75", "70", "100"],
    explanation:
      "Equivalent mutants cannot be killed, so they leave the count: 90 killed of the 100 that could be, 90 per cent. 90 of 120 would blame the tests for what no test can do.",
    hints: ["Which mutants could no test kill?", "Divide the killed by the mutants that could be killed."],
  }),
  written({
    id: "mut-equivalent",
    concept: "test.mutation",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "mut-score",
    prompt: "What is a mutant called that behaves exactly as the original on every input, so that no test can kill it?",
    question: { kind: "word" },
    key: { kind: "word", expected: "equivalent mutant", accept: ["equivalent", "an equivalent mutant"] },
    wrong: ["surviving mutant", "killed mutant", "flaky mutant"],
    explanation:
      "An equivalent mutant. A surviving one is merely not yet killed, and may be killable by a better test; an equivalent one never is.",
    hints: [
      "It is equal in behaviour to the original.",
      "Every equivalent mutant survives, but not every survivor is equivalent.",
    ],
  }),
  written({
    id: "mut-killed",
    concept: "test.mutation",
    mode: "fluency",
    difficulty: -1,
    seconds: 30,
    slot: "mut-score",
    prompt: "A mutant for which at least one test fails is said to be what?",
    question: { kind: "word" },
    key: { kind: "word", expected: "killed", accept: ["dead", "caught"] },
    wrong: ["survived", "equivalent", "flaky"],
    explanation: "Killed: the suite noticed the change. A mutant for which every test passes has survived.",
    hints: ["The opposite of survived.", "The tests caught it."],
  }),
  written({
    id: "mut-cost",
    concept: "test.mutation",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "mut-score",
    prompt:
      "A suite takes 3 seconds to run. mutmut makes 400 mutants and runs the whole suite on each. How many minutes does that take?",
    question: { kind: "number" },
    key: { kind: "number", value: 20 },
    check: "400 * 3 / 60",
    wrong: ["1200", "40", "3"],
    explanation:
      "400 runs of 3 seconds is 1200 seconds, 20 minutes. Running only the tests that cover each mutant's line cuts it a long way.",
    hints: ["One run of the suite for each mutant.", "Turn the seconds into minutes."],
  }),
  written({
    id: "mut-uncovered",
    concept: "test.mutation",
    mode: "fluency",
    difficulty: 0,
    seconds: 40,
    slot: "mut-score",
    prompt:
      "Coverage shows that no test runs lines 40 to 45, and mutmut makes 9 mutants on those lines. How many of the 9 can the suite as it is kill?",
    question: { kind: "number" },
    key: { kind: "number", value: 0 },
    wrong: ["9", "3", "1"],
    explanation:
      "A test can only notice a change to a line it runs. All 9 survive, which is why tools skip running the suite for them at all.",
    hints: ["Can a test notice a change in a line it never runs?", "Coverage comes first."],
  }),
  written({
    id: "mut-boundary",
    concept: "test.mutation",
    mode: "reasoning",
    difficulty: 0.5,
    seconds: 60,
    slot: "mut-score",
    prompt:
      "mutmut reports that changing `>=` to `>` in `discount` survives `test_discount`. Which value of `total` must a new assert use to kill that mutant?",
    question: { kind: "number", code: DISCOUNT },
    key: { kind: "number", value: 500 },
    run: { value: "[t for t in range(0, 1001) if (t >= 500) != (t > 500)][0]" },
    explanation:
      "total >= 500 and total > 500 differ only at 500 itself, so only a test on the boundary, discount(500) == 50, kills it.",
    hints: ["Where do >= and > disagree?", "Try the boundary value itself."],
  }),
  written({
    id: "mut-which-equivalent",
    concept: "test.mutation",
    mode: "reasoning",
    difficulty: 1,
    seconds: 120,
    slot: "mut-score",
    prompt:
      "Four mutants of `largest`, which returns the largest number of a non-empty list. Which mutant is equivalent, so that no test can kill it? Give its number.",
    question: { kind: "number", code: LARGEST },
    key: { kind: "number", value: 2 },
    run: {
      value:
        '(lambda ks: ks[0] if len(ks) == 1 else -1)([k for k, m in enumerate([mutant_1, mutant_2, mutant_3, mutant_4], 1) if all(m(list(xs)) == largest(list(xs)) for n in range(1, 4) for xs in __import__("itertools").product(range(-2, 3), repeat=n))])',
    },
    explanation:
      "Mutant 2 takes an equal number as the new best, which changes nothing: the best value is the same. Mutant 1 starts from the last item and never looks at the first, mutant 3 skips the second item, and mutant 4 returns 0 for a list of negative numbers.",
    hints: [
      "For each mutant, look for a list where it gives a different answer.",
      "Try lists with equal items, and lists of negative numbers.",
    ],
  }),
  written({
    id: "mut-kill-tests",
    concept: "test.mutation",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "mut-score",
    prompt:
      "`fee` charges a percentage of an amount, 2 per cent for members and 5 for others, rounded down, plus 1, and nothing for an amount of 0 or less. A weak suite lets three mutants survive. Write at least three tests that pass on `fee` and kill each mutant: one changes `<=` to `<`, one changes the member rate `2` to `3`, and one changes `+ 1` to `+ 0`. Run tests runs your file with pytest on `fee` and on each mutant.",
    question: {
      kind: "code",
      fileName: "test_fee.py",
      starterCode: `${FEE}


def test_fee_is_a_number():
    assert fee(1000, True) >= 0
`,
      tests: pytestCatches("fee", FEE, [
        {
          why: "charges for an amount of 0",
          code: `def fee(amount, member):
    if amount < 0:
        return 0
    rate = 2 if member else 5
    return amount * rate // 100 + 1`,
        },
        {
          why: "charges members 3 per cent",
          code: `def fee(amount, member):
    if amount <= 0:
        return 0
    rate = 3 if member else 5
    return amount * rate // 100 + 1`,
        },
        {
          why: "leaves out the 1",
          code: `def fee(amount, member):
    if amount <= 0:
        return 0
    rate = 2 if member else 5
    return amount * rate // 100 + 0`,
        },
      ]),
    },
    solution: `${FEE}


def test_nothing_for_zero():
    assert fee(0, False) == 0


def test_member_rate():
    assert fee(1000, True) == 21


def test_other_rate():
    assert fee(1000, False) == 51
`,
    hints: [
      "Each mutant needs an assert on an input where it gives a different answer from fee.",
      "The <= mutant differs only at an amount of exactly 0.",
      "Assert the exact fee, not just that it is a number.",
    ],
  }),
  written({
    id: "mut-survivors",
    concept: "test.mutation",
    mode: "reasoning",
    difficulty: 1,
    slot: "mut-score",
    prompt:
      "Write `survivors(source, name, check, mutations)`, a mutation tester. For each `(old, new)` pair in `mutations`, in order, and each place `old` appears in `source`, from the left, make a mutant with that one place changed. Skip a mutant that is not valid Python. Otherwise run it with `exec` in a fresh dictionary, take the function called `name` from it, and call `check` with that function: the mutant is killed if `check` raises any exception. Return a list of the survivors' changed lines, each stripped of spaces at its ends.",
    question: {
      kind: "code",
      fileName: "survivors.py",
      starterCode: "def survivors(source, name, check, mutations):\n    return []\n",
      tests: `SOURCE = """def clamp(x, low, high):
    if x < low:
        return low
    if x > high:
        return high
    return x
"""


def weak(clamp):
    assert clamp(5, 0, 10) == 5
    assert clamp(-3, 0, 10) == 0


def strong(clamp):
    weak(clamp)
    assert clamp(0, 0, 10) == 0
    assert clamp(10, 0, 10) == 10
    assert clamp(12, 0, 10) == 10


OFF_BY_ONE = [("return low", "return low + 1"), ("return high", "return high - 1")]


def test_weak_suite():
    expect_equal(survivors(SOURCE, "clamp", weak, OFF_BY_ONE), ["return high - 1"])


def test_strong_suite():
    expect_equal(survivors(SOURCE, "clamp", strong, OFF_BY_ONE), [])


def test_equivalent_mutants_always_survive():
    boundaries = [("<", "<="), (">", ">=")]
    expect_equal(survivors(SOURCE, "clamp", strong, boundaries), ["if x <= low:", "if x >= high:"])


def test_each_place_on_its_own():
    expect_equal(survivors(SOURCE, "clamp", weak, [("high", "low")]), ["return low"])


def test_invalid_mutants_are_skipped():
    expect_equal(survivors(SOURCE, "clamp", weak, [("(", "[")]), [])


def test_any_error_kills():
    expect_equal(survivors(SOURCE, "clamp", weak, [("x < low", "x < str(low)")]), [])
`,
    },
    solution: `def survivors(source, name, check, mutations):
    found = []
    for old, new in mutations:
        at = source.find(old)
        while at != -1:
            mutant = source[:at] + new + source[at + len(old):]
            row = source.count("\\n", 0, at)
            at = source.find(old, at + 1)
            try:
                code = compile(mutant, "mutant.py", "exec")
            except SyntaxError:
                continue
            space = {}
            try:
                exec(code, space)
                check(space[name])
            except Exception:
                continue
            found.append(mutant.splitlines()[row].strip())
    return found
`,
    hints: [
      "source.find(old, start) finds the next place, and -1 when there is none.",
      "compile raises SyntaxError for a mutant that is not valid Python.",
      "Count the newlines before the place to know which line changed.",
    ],
  }),

  // Fuzzing.
  written({
    id: "fz-keep",
    concept: "test.fuzzing",
    mode: "fluency",
    difficulty: -0.5,
    seconds: 35,
    slot: "fz-guided",
    prompt: "A coverage-guided fuzzer adds a new input to its corpus when the input does what?",
    question: { kind: "word" },
    key: {
      kind: "word",
      expected: "reaches new code",
      accept: ["new coverage", "reaches new coverage", "runs new code", "covers new code", "runs a new line"],
    },
    wrong: ["crashes", "runs faster", "is shorter"],
    explanation:
      "It keeps an input that reaches a line or branch no earlier input reached, and builds new inputs from it. A crashing input is saved as a finding, not built on.",
    hints: ["Coverage steers it.", "What makes an input worth building on?"],
  }),
  written({
    id: "fz-sanitiser",
    concept: "test.fuzzing",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "fz-guided",
    prompt:
      "Which clang option adds AddressSanitizer, so that a write one byte past the end of an array stops a fuzzed C program at once?",
    question: { kind: "word" },
    key: { kind: "word", expected: "-fsanitize=address", accept: ["fsanitize=address"] },
    wrong: ["-O2", "-g", "-Wall"],
    explanation:
      "-fsanitize=address checks every access, and stops the program at a bad one. Without it the write may corrupt memory silently, and the fuzzer sees nothing.",
    hints: ["The sanitiser is for addresses.", "It starts -fsanitize."],
  }),
  written({
    id: "fz-atheris",
    concept: "test.fuzzing",
    mode: "fluency",
    difficulty: 0,
    seconds: 30,
    slot: "fz-guided",
    prompt:
      "Which library fuzzes Python code with libFuzzer's engine, calling a function `TestOneInput(data)` with bytes?",
    question: { kind: "word" },
    key: { kind: "word", expected: "Atheris", accept: ["atheris"] },
    wrong: ["Hypothesis", "mutmut", "coverage.py"],
    explanation:
      "Atheris, from Google: atheris.instrument_imports() adds the coverage it steers by, and atheris.Fuzz() runs TestOneInput on input after input.",
    hints: ["Not the property-based testing library.", "Its fuzz target is TestOneInput."],
  }),
  written({
    id: "fz-blind",
    concept: "test.fuzzing",
    mode: "fluency",
    difficulty: 0,
    seconds: 45,
    slot: "fz-guided",
    prompt:
      "A crash needs an input whose first three bytes are three particular values. A blind fuzzer tries random three-byte inputs. On average, about how many tries does it take to hit them?",
    question: { kind: "number" },
    key: { kind: "number", value: 16777216 },
    check: "256 ** 3",
    wrong: ["768", "65536", "256"],
    explanation:
      "Each byte has 256 values, so a random input matches all three with chance 1 in 256³, and takes about 16,777,216 tries.",
    hints: ["How many values can one byte take?", "All three must be right at once."],
  }),
  written({
    id: "fz-guided-tries",
    concept: "test.fuzzing",
    mode: "fluency",
    difficulty: 0.5,
    seconds: 50,
    slot: "fz-guided",
    prompt:
      "The same crash, under a coverage-guided fuzzer: each byte is checked by its own if, so getting one more byte right runs a new line, and that input is kept and built on. Trying random values for the next byte, about how many tries does it take on average for all three?",
    question: { kind: "number" },
    key: { kind: "number", value: 768 },
    check: "3 * 256",
    wrong: ["16777216", "256", "65536"],
    explanation:
      "Each byte takes about 256 tries, and the bytes are found one after another rather than all at once: 3 × 256 = 768.",
    hints: ["The bytes are found one at a time.", "Add the tries, do not multiply them."],
  }),
  written({
    id: "fz-assert",
    concept: "test.fuzzing",
    mode: "fluency",
    difficulty: 0,
    seconds: 35,
    slot: "fz-guided",
    prompt:
      "A fuzz target only calls `parse(data)`. A bug makes `parse` return a wrong result without raising. What must the target add for the fuzzer to find that bug?",
    question: { kind: "word" },
    key: { kind: "word", expected: "an assert", accept: ["assert", "assertion", "assertions", "asserts"] },
    wrong: ["a seed", "a corpus", "more inputs"],
    explanation:
      "A fuzzer only sees crashes. An assert, such as a round trip that parses, writes back and parses again, turns a wrong answer into one.",
    hints: ["What does a fuzzer notice?", "Turn a wrong answer into an exception."],
  }),
  written({
    id: "fz-crash-count",
    concept: "test.fuzzing",
    mode: "reasoning",
    difficulty: 1,
    seconds: 90,
    slot: "fz-guided",
    prompt: "For how many of the 256 one-byte inputs, `bytes([b])` for `b` from 0 to 255, does `crashes` return True?",
    question: { kind: "number", code: TARGET },
    key: { kind: "number", value: 6 },
    run: { value: "sum(crashes(bytes([b])) for b in range(256))" },
    explanation:
      "251 to 255 raise ValueError: five inputs. Of the rest, those with kind % 16 == 7 divide by kind - 39, and 39 % 16 == 7, so 39 divides by zero: one more, six in all.",
    hints: ["Count the kinds above 250.", "Which kind makes kind - 39 zero, and does it pass the % 16 check?"],
  }),
  written({
    id: "fz-fuzzer",
    concept: "test.fuzzing",
    mode: "reasoning",
    difficulty: 1,
    slot: "fz-guided",
    prompt:
      "Write `fuzz(target, seeds, tries, seed)`, a coverage-guided fuzzer. With `rng = random.Random(seed)`, keep a corpus, starting as the seed inputs, and the set of lines they run. On each of up to `tries` tries, pick an input from the corpus, change one byte of it, chosen at random, to a random value (or, if it is empty, make it one random byte), and run it with `lines_hit`. Return the first input that crashes. Add an input that runs a line not seen before to the corpus. Return `None` if nothing crashes.",
    question: {
      kind: "code",
      fileName: "fuzz.py",
      starterCode: `import random
import sys


def lines_hit(target, data):
    """The lines of target that run on data, and whether it raised."""
    lines = set()

    def tracer(frame, event, arg):
        if frame.f_code is target.__code__ and event == "line":
            lines.add(frame.f_lineno)
        return tracer

    sys.settrace(tracer)
    try:
        target(data)
        crashed = False
    except Exception:
        crashed = True
    finally:
        sys.settrace(None)
    return lines, crashed


def fuzz(target, seeds, tries, seed):
    return None
`,
      tests: `def needs_fu(data):
    if len(data) >= 2:
        if data[0] == ord("F"):
            if data[1] == ord("U"):
                raise RuntimeError("found it")
    return 0


def never_crashes(data):
    return len(data)


def test_finds_the_crash():
    found = fuzz(needs_fu, [b"ab"], 20000, 1)
    expect_equal(found is not None and found[:2] == b"FU", True)


def test_finds_it_from_other_seeds():
    for s in (3, 4):
        found = fuzz(needs_fu, [b"zz"], 20000, s)
        expect_equal(found is not None and found[:2] == b"FU", True)


def test_none_when_nothing_crashes():
    expect_equal(fuzz(never_crashes, [b"x"], 300, 2), None)


def test_an_empty_seed():
    found = fuzz(needs_fu, [b""], 30000, 5)
    expect_equal(found is None or found[:2] == b"FU", True)
`,
    },
    solution: `import random
import sys


def lines_hit(target, data):
    """The lines of target that run on data, and whether it raised."""
    lines = set()

    def tracer(frame, event, arg):
        if frame.f_code is target.__code__ and event == "line":
            lines.add(frame.f_lineno)
        return tracer

    sys.settrace(tracer)
    try:
        target(data)
        crashed = False
    except Exception:
        crashed = True
    finally:
        sys.settrace(None)
    return lines, crashed


def fuzz(target, seeds, tries, seed):
    rng = random.Random(seed)
    corpus = list(seeds)
    seen = set()
    for data in corpus:
        seen |= lines_hit(target, data)[0]
    for _ in range(tries):
        data = bytearray(rng.choice(corpus))
        if data:
            data[rng.randrange(len(data))] = rng.randrange(256)
        else:
            data.append(rng.randrange(256))
        data = bytes(data)
        lines, crashed = lines_hit(target, data)
        if crashed:
            return data
        if not lines <= seen:
            corpus.append(data)
            seen |= lines
    return None
`,
    hints: [
      "A bytearray can have one byte changed; turn it back into bytes before running it.",
      "lines <= seen is True when every line was seen before.",
      "Keep the inputs that run new lines: the next change starts from one of them.",
    ],
  }),
  written({
    id: "fz-round-trip",
    concept: "test.fuzzing",
    mode: "reasoning",
    difficulty: 0.5,
    slot: "fz-guided",
    prompt:
      "Write `check(data, encode, decode)`, a fuzz target that finds wrong answers as well as crashes. Decode `data`; if that raises `ValueError`, the input is simply invalid, so return. Otherwise encode what was decoded and decode it again, and assert that the two decoded values are equal. Let any other exception through: it is a crash the fuzzer should see.",
    question: {
      kind: "code",
      fileName: "target.py",
      starterCode: "def check(data, encode, decode):\n    decode(data)\n",
      tests: `import random as _random

${RECORDS}


def bad_encode(record):
    name, age = record
    raw = name.encode("ascii")
    return bytes([len(raw)]) + raw + bytes([age // 2 * 2])


def crashing_decode(data):
    return data[0], data[5]


def inputs():
    rng = _random.Random(8)
    made = []
    for _ in range(3000):
        size = rng.randint(0, 3)
        name = bytes(rng.choice(b"abc") for _ in range(size))
        made.append(bytes([size]) + name + bytes([rng.randrange(256)]))
        made.append(bytes(rng.randrange(256) for _ in range(rng.randint(0, 4))))
    return made


def test_the_right_codec_passes():
    for data in inputs():
        check(data, encode, decode)


def test_a_wrong_encode_is_caught():
    caught = False
    for data in inputs():
        try:
            check(data, bad_encode, decode)
        except AssertionError:
            caught = True
            break
    expect_equal(caught, True)


def test_crashes_get_through():
    with expect_raises(IndexError):
        check(b"\\x01", encode, crashing_decode)
`,
    },
    solution: `def check(data, encode, decode):
    try:
        first = decode(data)
    except ValueError:
        return
    again = decode(encode(first))
    assert again == first, (data, first, again)
`,
    hints: [
      "Only the first decode may fail as invalid input; put just that in try.",
      "UnicodeDecodeError is a kind of ValueError, so invalid text is invalid input too.",
      "Assert the second decode equals the first, with the input in the message.",
    ],
  }),
];
